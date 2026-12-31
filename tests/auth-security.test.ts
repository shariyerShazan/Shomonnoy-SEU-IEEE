import { describe, expect, it } from "vitest";
import {
  createFieldReportSchema,
  createMissionSchema,
  createPartnershipSchema,
  languagePreferenceSchema,
  loginSchema,
} from "@/domain/schemas";
import type { SessionUser } from "@/domain/types";
import {
  hasRole,
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth/session";
import {
  buildRateLimitHeaders,
  cacheInvalidateByPrefix,
  distributedRateLimit,
  getOrSetCache,
} from "@/lib/cache/redis";
import { checkRateLimit, escapeCsvCell, handleRouteError } from "@/lib/security/http";

describe("Auth, RBAC & Security Safeguards", () => {
  it("hashes and verifies bcrypt passwords accurately", async () => {
    const hash = await hashPassword("Org@2026!");
    expect(hash).not.toBe("Org@2026!");
    expect(await verifyPassword("Org@2026!", hash)).toBe(true);
    expect(await verifyPassword("WrongPass!", hash)).toBe(false);
  });

  it("signs and verifies HS256 JWT session tokens and rejects tampered tokens", async () => {
    const user: SessionUser = {
      id: "user-org-haor",
      email: "ngo.north@shomonnoy.org",
      name: "Rafiqul Islam (Demo Coordinator)",
      role: "ORGANIZATION",
      organizationId: "org-haor",
      organizationName: "Haor Relief Network (Demo NGO)",
      preferredLanguage: "bn",
    };

    const token = await signSessionToken(user);
    const verified = await verifySessionToken(token);
    expect(verified).toEqual(user);

    const tampered = await verifySessionToken(`${token}tampered`);
    expect(tampered).toBeNull();
  });

  it("enforces role permissions cleanly via hasRole", () => {
    const observer: SessionUser = {
      id: "u-obs",
      email: "donor@shomonnoy.org",
      name: "Observer",
      role: "OBSERVER",
      organizationId: "org-csr",
      organizationName: "CSR",
      preferredLanguage: "en",
    };
    expect(hasRole(observer, ["ADMIN", "ORGANIZATION"])).toBe(false);
    expect(hasRole(observer, ["OBSERVER", "ADMIN"])).toBe(true);
    expect(hasRole(null, ["OBSERVER"])).toBe(false);
  });

  it("prevents CSV formula injection and properly quotes commas/quotes", () => {
    expect(escapeCsvCell("=SUM(A1:A5)")).toBe("'=SUM(A1:A5)");
    expect(escapeCsvCell("+CMD|' /C calc'!A0")).toBe("'+CMD|' /C calc'!A0");
    expect(escapeCsvCell("Tahirpur, Sunamganj")).toBe('"Tahirpur, Sunamganj"');
    expect(escapeCsvCell('Said "Urgent"')).toBe('"Said ""Urgent"""');
  });

  it("enforces sliding-window rate limits per key", () => {
    const key = `test-key-${Date.now()}`;
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(false);
  });

  it("validates payloads with strict Zod schemas and rejects malformed inputs", () => {
    expect(loginSchema.safeParse({ email: "not-an-email", password: "123" }).success).toBe(
      false
    );
    expect(
      createMissionSchema.safeParse({
        title: "Valid Mission Launch",
        zoneId: "zone-tahirpur",
        category: "FOOD_WATER",
        plannedUnits: 250,
        volunteersAssigned: 12,
        startDate: "2026-12-31",
        endDate: "2027-01-05",
      }).success
    ).toBe(true);
    expect(
      createPartnershipSchema.safeParse({
        resourceId: "res-1",
        targetZoneId: "zone-tahirpur",
        requestedQuantity: -5,
        purpose: "short",
      }).success
    ).toBe(false);
    expect(
      createFieldReportSchema.safeParse({
        zoneId: "zone-tahirpur",
        reportType: "NEED_ASSESSMENT",
        urgentCategory: "MEDICAL",
        reportedGapUnits: 120,
        verifiedDeliveredUnits: 0,
        summary: "Verified 120 households needing ORS kits in remote haor.",
      }).success
    ).toBe(true);
    expect(languagePreferenceSchema.safeParse({ language: "bn" }).success).toBe(true);
    expect(languagePreferenceSchema.safeParse({ language: "fr" }).success).toBe(false);
  });

  it("caches responses with HIT/MISS telemetry and invalidates cleanly on mutation", async () => {
    const key = `shomonnoy:test-cache:${Date.now()}`;
    let calls = 0;

    const first = await getOrSetCache(key, 30, async () => {
      calls += 1;
      return { value: 42 };
    });
    expect(first.status).toBe("MISS");
    expect(first.value).toEqual({ value: 42 });
    expect(calls).toBe(1);

    const second = await getOrSetCache(key, 30, async () => {
      calls += 1;
      return { value: 99 };
    });
    expect(second.status).toBe("HIT");
    expect(second.value).toEqual({ value: 42 });
    expect(calls).toBe(1);

    await cacheInvalidateByPrefix("shomonnoy:test-cache:");

    const third = await getOrSetCache(key, 30, async () => {
      calls += 1;
      return { value: 100 };
    });
    expect(third.status).toBe("MISS");
    expect(third.value).toEqual({ value: 100 });
    expect(calls).toBe(2);
  });

  it("enforces distributed rate limit and generates standard X-RateLimit headers", async () => {
    const id = `rl-test-${Date.now()}`;
    const r1 = await distributedRateLimit(id, 2, 60);
    const r2 = await distributedRateLimit(id, 2, 60);
    const r3 = await distributedRateLimit(id, 2, 60);

    expect(r1.allowed).toBe(true);
    expect(r2.allowed).toBe(true);
    expect(r3.allowed).toBe(false);

    const headers = buildRateLimitHeaders(r3);
    expect(headers["X-RateLimit-Limit"]).toBe("2");
    expect(headers["X-RateLimit-Remaining"]).toBe("0");
    expect(headers["Retry-After"]).toBeDefined();
  });

  it("sanitizes internal SQL / Drizzle errors so raw queries never leak to clients", async () => {
    const dbErr = new Error(
      'Failed query: select "id", "email", "password_hash" from "users" where "users"."email" = $1'
    );
    const res = handleRouteError(dbErr);
    expect(res.status).toBe(503);
    const body = (await res.json()) as { ok: boolean; error: string };
    expect(body.ok).toBe(false);
    expect(body.error).not.toContain("select");
    expect(body.error).not.toContain("password_hash");
  });
});

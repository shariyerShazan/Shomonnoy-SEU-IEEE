import { describe, expect, it } from "vitest";
import {
  createFieldReportSchema,
  createMissionSchema,
  createPartnershipSchema,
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
import { checkRateLimit, escapeCsvCell } from "@/lib/security/http";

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
  });
});

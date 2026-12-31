import { NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  buildRateLimitHeaders,
  distributedRateLimit,
  type RateLimitResult,
} from "@/lib/cache/redis";

interface RateBucket {
  count: number;
  resetAt: number;
}

const syncBuckets = new Map<string, RateBucket>();

/**
 * Synchronous in-memory rate limit helper (retained for pure unit tests).
 */
export function checkRateLimit(
  key: string,
  limit = 60,
  windowMs = 60_000
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const existing = syncBuckets.get(key);

  if (!existing || existing.resetAt <= now) {
    const next: RateBucket = { count: 1, resetAt: now + windowMs };
    syncBuckets.set(key, next);
    return { allowed: true, remaining: limit - 1, resetAt: next.resetAt };
  }

  if (existing.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    resetAt: existing.resetAt,
  };
}

/**
 * Distributed Redis-backed rate limit guard for API route handlers.
 */
export async function enforceRateLimit(
  request: Request,
  bucketName: string,
  limit = 60,
  windowSeconds = 60
): Promise<{ result: RateLimitResult; headers: Record<string, string>; blockedResponse: NextResponse | null }> {
  const clientId = getClientIdentifier(request);
  const result = await distributedRateLimit(`${bucketName}:${clientId}`, limit, windowSeconds);
  const headers = buildRateLimitHeaders(result);

  if (!result.allowed) {
    return {
      result,
      headers,
      blockedResponse: NextResponse.json(
        {
          ok: false,
          error: "Too many requests. Please slow down and try again shortly.",
        },
        { status: 429, headers }
      ),
    };
  }

  return { result, headers, blockedResponse: null };
}

export function getClientIdentifier(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") || "local-client";
}

export function jsonOk<T>(data: T, status = 200, headers?: HeadersInit) {
  return NextResponse.json({ ok: true, data }, { status, headers });
}

export function jsonError(
  message: string,
  status = 400,
  details?: unknown,
  headers?: HeadersInit
) {
  return NextResponse.json(
    {
      ok: false,
      error: message,
      ...(details !== undefined ? { details } : {}),
    },
    { status, headers }
  );
}

export function handleRouteError(err: unknown) {
  if (err instanceof ZodError) {
    return jsonError(
      "Validation failed",
      400,
      err.issues.map((i) => ({ path: i.path.join("."), message: i.message }))
    );
  }
  if (err instanceof Error) {
    if (err.message.startsWith("FORBIDDEN:")) {
      return jsonError(err.message.replace(/^FORBIDDEN:\s*/, ""), 403);
    }
    if (err.message.startsWith("NOT_FOUND:")) {
      return jsonError(err.message.replace(/^NOT_FOUND:\s*/, ""), 404);
    }
    if (err.message.startsWith("CONFLICT:")) {
      return jsonError(err.message.replace(/^CONFLICT:\s*/, ""), 409);
    }

    // Never expose raw SQL queries, Drizzle stack details, or internal DB errors to clients
    const looksInternal =
      err.name === "DrizzleQueryError" ||
      /failed query|select\s+"|insert\s+into|update\s+"|delete\s+from|database_url|econnrefused|enotfound|relation\s+"|column\s+"/i.test(
        err.message
      );

    if (looksInternal) {
      console.error("[API Internal DB Error]", err);
      return jsonError("Database service temporarily unavailable", 503);
    }

    if (err.message.startsWith("Unknown zoneId:")) {
      return jsonError(err.message, 404);
    }

    console.error("[API Unexpected Error]", err);
    return jsonError("Request could not be completed", 400);
  }
  return jsonError("Unexpected server error", 500);
}

/**
 * Escapes CSV cell values safely and prevents CSV formula injection.
 */
export function escapeCsvCell(
  value: string | number | boolean | null | undefined
): string {
  const raw = value === null || value === undefined ? "" : String(value);
  const neutralized = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

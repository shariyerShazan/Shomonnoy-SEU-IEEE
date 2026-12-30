import { NextResponse } from "next/server";
import { ZodError } from "zod";

interface RateBucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, RateBucket>();

/**
 * Lightweight sliding-window rate limiter for auth & mutation endpoints.
 */
export function checkRateLimit(
  key: string,
  limit = 60,
  windowMs = 60_000
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    const next: RateBucket = { count: 1, resetAt: now + windowMs };
    buckets.set(key, next);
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

export function jsonError(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    {
      ok: false,
      error: message,
      ...(details !== undefined ? { details } : {}),
    },
    { status }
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
    const safeMsg =
      err.message.includes("DATABASE_URL") || err.message.includes("connect")
        ? "Database service temporarily unavailable"
        : err.message;
    const status = err.message.startsWith("FORBIDDEN:")
      ? 403
      : err.message.startsWith("NOT_FOUND:")
        ? 404
        : err.message.startsWith("CONFLICT:")
          ? 409
          : 400;
    return jsonError(safeMsg.replace(/^(FORBIDDEN|NOT_FOUND|CONFLICT):\s*/, ""), status);
  }
  return jsonError("Unexpected server error", 500);
}

/**
 * Escapes CSV cell values safely and prevents CSV formula injection.
 */
export function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  const raw = value === null || value === undefined ? "" : String(value);
  const neutralized = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

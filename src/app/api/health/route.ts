import { sql } from "drizzle-orm";
import { getCacheBackendName } from "@/lib/cache/redis";
import { getDb, schema } from "@/lib/db";
import { SDG_METADATA } from "@/domain/types";
import { enforceRateLimit, jsonError, jsonOk } from "@/lib/security/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const rl = await enforceRateLimit(request, "health", 120, 60);
    if (rl.blockedResponse) return rl.blockedResponse;

    const db = getDb();
    const [zoneCount, orgCount, missionCount, partnershipCount] = await Promise.all([
      db.select({ count: sql<number>`count(*)::int` }).from(schema.zones),
      db.select({ count: sql<number>`count(*)::int` }).from(schema.organizations),
      db.select({ count: sql<number>`count(*)::int` }).from(schema.missions),
      db.select({ count: sql<number>`count(*)::int` }).from(schema.partnerships),
    ]);

    return jsonOk(
      {
        status: "healthy",
        service: "shomonnoy-coordination-hub",
        version: "1.1.0",
        timestamp: new Date().toISOString(),
        database: "connected (Neon PostgreSQL)",
        cache: {
          backend: getCacheBackendName(),
          strategy: "TTL + automatic write-through invalidation",
        },
        rateLimiting: {
          active: true,
          backend: getCacheBackendName(),
        },
        sdg: SDG_METADATA,
        counts: {
          zones: zoneCount[0]?.count ?? 0,
          organizations: orgCount[0]?.count ?? 0,
          missions: missionCount[0]?.count ?? 0,
          partnerships: partnershipCount[0]?.count ?? 0,
        },
      },
      200,
      rl.headers
    );
  } catch (err) {
    console.error("Health check failed:", err);
    return jsonError("Database health check failed", 503);
  }
}

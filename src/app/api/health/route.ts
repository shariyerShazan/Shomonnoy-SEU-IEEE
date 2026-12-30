import { sql } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { SDG_METADATA } from "@/domain/types";
import { jsonError, jsonOk } from "@/lib/security/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = getDb();
    const [zoneCount, orgCount, missionCount, partnershipCount] = await Promise.all([
      db.select({ count: sql<number>`count(*)::int` }).from(schema.zones),
      db.select({ count: sql<number>`count(*)::int` }).from(schema.organizations),
      db.select({ count: sql<number>`count(*)::int` }).from(schema.missions),
      db.select({ count: sql<number>`count(*)::int` }).from(schema.partnerships),
    ]);

    return jsonOk({
      status: "healthy",
      service: "shomonnoy-coordination-hub",
      version: "1.0.0",
      timestamp: new Date().toISOString(),
      database: "connected (PostgreSQL)",
      sdg: SDG_METADATA,
      counts: {
        zones: zoneCount[0]?.count ?? 0,
        organizations: orgCount[0]?.count ?? 0,
        missions: missionCount[0]?.count ?? 0,
        partnerships: partnershipCount[0]?.count ?? 0,
      },
    });
  } catch (err) {
    console.error("Health check failed:", err);
    return jsonError("Database health check failed", 503);
  }
}

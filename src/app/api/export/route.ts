import { NextResponse } from "next/server";
import { SDG_METADATA } from "@/domain/types";
import { enforceRateLimit, escapeCsvCell, handleRouteError } from "@/lib/security/http";
import { buildZonesCsv, getCachedOverviewData } from "@/services/coordination.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const rl = await enforceRateLimit(request, "export-data", 40, 60);
    if (rl.blockedResponse) return rl.blockedResponse;

    const { searchParams } = new URL(request.url);
    const format = (searchParams.get("format") || "json").toLowerCase();
    const cached = await getCachedOverviewData();
    const overview = cached.value;

    if (format === "csv") {
      const csv = buildZonesCsv(overview.zones, escapeCsvCell);
      return new NextResponse(csv, {
        status: 200,
        headers: {
          ...rl.headers,
          "X-Cache": cached.status,
          "X-Cache-Backend": cached.backend,
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="shomonnoy-sdg17-impact-ledger.csv"',
          "Cache-Control": "no-store",
        },
      });
    }

    return new NextResponse(
      JSON.stringify(
        {
          datasetNotice:
            "Synthetic demonstration dataset for SEU CS Spark 2026 (SDG 17, Target 17.17). No real personal data.",
          exportedAt: new Date().toISOString(),
          sdg: SDG_METADATA,
          kpis: overview.kpis,
          zones: overview.zones,
          partnerships: overview.partnerships,
        },
        null,
        2
      ),
      {
        status: 200,
        headers: {
          ...rl.headers,
          "X-Cache": cached.status,
          "X-Cache-Backend": cached.backend,
          "Content-Type": "application/json; charset=utf-8",
          "Content-Disposition": 'attachment; filename="shomonnoy-sdg17-impact-ledger.json"',
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (err) {
    return handleRouteError(err);
  }
}

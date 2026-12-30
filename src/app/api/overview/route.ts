import { getOverviewData } from "@/services/coordination.service";
import { handleRouteError, jsonOk } from "@/lib/security/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getOverviewData();
    return jsonOk(data, 200, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

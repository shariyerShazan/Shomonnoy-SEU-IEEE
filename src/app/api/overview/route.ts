import { getCachedOverviewData } from "@/services/coordination.service";
import { enforceRateLimit, handleRouteError, jsonOk } from "@/lib/security/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const rl = await enforceRateLimit(request, "overview-read", 120, 60);
    if (rl.blockedResponse) return rl.blockedResponse;

    const cached = await getCachedOverviewData();
    return jsonOk(cached.value, 200, {
      ...rl.headers,
      "X-Cache": cached.status,
      "X-Cache-Backend": cached.backend,
      "Cache-Control": "private, max-age=10",
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

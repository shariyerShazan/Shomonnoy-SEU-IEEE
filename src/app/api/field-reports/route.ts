import { createFieldReportSchema } from "@/domain/schemas";
import { getSessionUser } from "@/lib/auth/session";
import { enforceRateLimit, handleRouteError, jsonError, jsonOk } from "@/lib/security/http";
import { getCachedOverviewData, submitFieldReport } from "@/services/coordination.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const rl = await enforceRateLimit(request, "field-read", 120, 60);
    if (rl.blockedResponse) return rl.blockedResponse;

    const cached = await getCachedOverviewData();
    return jsonOk(
      { fieldReports: cached.value.fieldReports },
      200,
      { ...rl.headers, "X-Cache": cached.status, "X-Cache-Backend": cached.backend }
    );
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request) {
  try {
    const rl = await enforceRateLimit(request, "field-write", 40, 60);
    if (rl.blockedResponse) return rl.blockedResponse;

    const user = await getSessionUser();
    if (!user) {
      return jsonError("Authentication required", 401, undefined, rl.headers);
    }

    const body = await request.json();
    const parsed = createFieldReportSchema.parse(body);
    const result = await submitFieldReport(user, parsed);
    return jsonOk(result, 201, rl.headers);
  } catch (err) {
    return handleRouteError(err);
  }
}

import { createResourceSchema } from "@/domain/schemas";
import { getSessionUser } from "@/lib/auth/session";
import { enforceRateLimit, handleRouteError, jsonError, jsonOk } from "@/lib/security/http";
import { createShareableResource, getCachedOverviewData } from "@/services/coordination.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const rl = await enforceRateLimit(request, "resources-read", 120, 60);
    if (rl.blockedResponse) return rl.blockedResponse;

    const cached = await getCachedOverviewData();
    return jsonOk(
      { resources: cached.value.resources },
      200,
      { ...rl.headers, "X-Cache": cached.status, "X-Cache-Backend": cached.backend }
    );
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request) {
  try {
    const rl = await enforceRateLimit(request, "resources-write", 40, 60);
    if (rl.blockedResponse) return rl.blockedResponse;

    const user = await getSessionUser();
    if (!user) {
      return jsonError("Authentication required", 401, undefined, rl.headers);
    }

    const body = await request.json();
    const parsed = createResourceSchema.parse(body);
    const result = await createShareableResource(user, parsed);
    return jsonOk(result, 201, rl.headers);
  } catch (err) {
    return handleRouteError(err);
  }
}

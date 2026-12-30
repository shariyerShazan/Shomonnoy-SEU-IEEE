import { redirectMissionSchema } from "@/domain/schemas";
import { getSessionUser } from "@/lib/auth/session";
import { enforceRateLimit, handleRouteError, jsonError, jsonOk } from "@/lib/security/http";
import { redirectMissionToZone } from "@/services/coordination.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const rl = await enforceRateLimit(request, "mission-redirect", 40, 60);
    if (rl.blockedResponse) return rl.blockedResponse;

    const user = await getSessionUser();
    if (!user) {
      return jsonError("Authentication required", 401, undefined, rl.headers);
    }

    const { id } = await context.params;
    const body = await request.json();
    const parsed = redirectMissionSchema.parse(body);
    const result = await redirectMissionToZone(
      user,
      id,
      parsed.targetZoneId,
      parsed.reason
    );
    return jsonOk(result, 200, rl.headers);
  } catch (err) {
    return handleRouteError(err);
  }
}

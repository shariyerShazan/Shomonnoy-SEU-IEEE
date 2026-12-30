import { redirectMissionSchema } from "@/domain/schemas";
import { getSessionUser } from "@/lib/auth/session";
import { handleRouteError, jsonError, jsonOk } from "@/lib/security/http";
import { redirectMissionToZone } from "@/services/coordination.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return jsonError("Authentication required", 401);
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
    return jsonOk(result);
  } catch (err) {
    return handleRouteError(err);
  }
}

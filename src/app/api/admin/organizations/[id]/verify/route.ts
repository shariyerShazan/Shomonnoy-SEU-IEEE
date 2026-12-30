import { verifyOrganizationSchema } from "@/domain/schemas";
import { getSessionUser } from "@/lib/auth/session";
import { handleRouteError, jsonError, jsonOk } from "@/lib/security/http";
import { verifyOrganizationByAdmin } from "@/services/coordination.service";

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
    const parsed = verifyOrganizationSchema.parse(body);
    const result = await verifyOrganizationByAdmin(user, id, parsed.verified);
    return jsonOk(result);
  } catch (err) {
    return handleRouteError(err);
  }
}

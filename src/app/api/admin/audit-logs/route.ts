import { getSessionUser } from "@/lib/auth/session";
import { handleRouteError, jsonError, jsonOk } from "@/lib/security/http";
import { getAuditLogs } from "@/services/coordination.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return jsonError("Authentication required", 401);
    }
    const logs = await getAuditLogs(user, 50);
    return jsonOk({ logs });
  } catch (err) {
    return handleRouteError(err);
  }
}

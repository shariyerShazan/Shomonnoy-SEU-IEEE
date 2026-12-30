import { getSessionUser } from "@/lib/auth/session";
import { enforceRateLimit, jsonOk } from "@/lib/security/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const rl = await enforceRateLimit(request, "auth-me", 120, 60);
  if (rl.blockedResponse) return rl.blockedResponse;

  const user = await getSessionUser();
  return jsonOk({ user }, 200, rl.headers);
}

import { getSessionUser } from "@/lib/auth/session";
import { jsonOk } from "@/lib/security/http";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  return jsonOk({ user });
}

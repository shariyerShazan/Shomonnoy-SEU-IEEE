import { SESSION_COOKIE_NAME } from "@/lib/auth/session";
import { enforceRateLimit, jsonOk } from "@/lib/security/http";

export async function POST(request: Request) {
  const rl = await enforceRateLimit(request, "auth-logout", 60, 60);
  if (rl.blockedResponse) return rl.blockedResponse;

  const response = jsonOk({ loggedOut: true }, 200, rl.headers);
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}

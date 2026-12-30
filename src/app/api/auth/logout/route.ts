import { SESSION_COOKIE_NAME } from "@/lib/auth/session";
import { jsonOk } from "@/lib/security/http";

export async function POST() {
  const response = jsonOk({ loggedOut: true });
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

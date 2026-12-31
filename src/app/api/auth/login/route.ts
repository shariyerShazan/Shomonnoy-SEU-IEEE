import { eq } from "drizzle-orm";
import { loginSchema } from "@/domain/schemas";
import type { SessionUser, UserRole } from "@/domain/types";
import {
  buildSessionCookieOptions,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth/session";
import { getDb, schema } from "@/lib/db";
import {
  enforceRateLimit,
  handleRouteError,
  jsonError,
  jsonOk,
} from "@/lib/security/http";

export async function POST(request: Request) {
  try {
    const rl = await enforceRateLimit(request, "auth-login", 25, 60);
    if (rl.blockedResponse) return rl.blockedResponse;

    const body = await request.json();
    const parsed = loginSchema.parse(body);

    const db = getDb();
    const [userRow] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, parsed.email.toLowerCase()))
      .limit(1);

    if (!userRow) {
      return jsonError("Invalid email or password", 401, undefined, rl.headers);
    }

    const valid = await verifyPassword(parsed.password, userRow.passwordHash);
    if (!valid) {
      return jsonError("Invalid email or password", 401, undefined, rl.headers);
    }

    let organizationName: string | null = null;
    if (userRow.organizationId) {
      const [org] = await db
        .select({ name: schema.organizations.name })
        .from(schema.organizations)
        .where(eq(schema.organizations.id, userRow.organizationId))
        .limit(1);
      organizationName = org?.name ?? null;
    }

    const sessionUser: SessionUser = {
      id: userRow.id,
      email: userRow.email,
      name: userRow.name,
      role: userRow.role as UserRole,
      organizationId: userRow.organizationId,
      organizationName,
      preferredLanguage: userRow.preferredLanguage === "bn" ? "bn" : "en",
    };

    const token = await signSessionToken(sessionUser);
    const response = jsonOk({ user: sessionUser }, 200, rl.headers);
    response.cookies.set({
      ...buildSessionCookieOptions(),
      value: token,
    });
    return response;
  } catch (err) {
    return handleRouteError(err);
  }
}

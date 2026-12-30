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
  checkRateLimit,
  getClientIdentifier,
  handleRouteError,
  jsonError,
  jsonOk,
} from "@/lib/security/http";

export async function POST(request: Request) {
  try {
    const clientIp = getClientIdentifier(request);
    const limit = checkRateLimit(`login:${clientIp}`, 30, 60_000);
    if (!limit.allowed) {
      return jsonError("Too many login attempts. Please wait a minute.", 429);
    }

    const body = await request.json();
    const parsed = loginSchema.parse(body);

    const db = getDb();
    const [userRow] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, parsed.email.toLowerCase()))
      .limit(1);

    if (!userRow) {
      return jsonError("Invalid email or password", 401);
    }

    const valid = await verifyPassword(parsed.password, userRow.passwordHash);
    if (!valid) {
      return jsonError("Invalid email or password", 401);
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
    };

    const token = await signSessionToken(sessionUser);
    const response = jsonOk({ user: sessionUser });
    response.cookies.set({
      ...buildSessionCookieOptions(),
      value: token,
    });
    return response;
  } catch (err) {
    return handleRouteError(err);
  }
}

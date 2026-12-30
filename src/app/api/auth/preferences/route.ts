import { eq } from "drizzle-orm";
import { languagePreferenceSchema } from "@/domain/schemas";
import {
  buildSessionCookieOptions,
  getSessionUser,
  signSessionToken,
} from "@/lib/auth/session";
import { getDb, schema } from "@/lib/db";
import {
  enforceRateLimit,
  handleRouteError,
  jsonError,
  jsonOk,
} from "@/lib/security/http";

export async function PUT(request: Request) {
  try {
    const rl = await enforceRateLimit(request, "auth-preferences", 30, 60);
    if (rl.blockedResponse) return rl.blockedResponse;

    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return jsonError("Authentication required", 401, undefined, rl.headers);
    }

    const parsed = languagePreferenceSchema.parse(await request.json());
    const [updatedUser] = await getDb()
      .update(schema.users)
      .set({ preferredLanguage: parsed.language })
      .where(eq(schema.users.id, sessionUser.id))
      .returning({ preferredLanguage: schema.users.preferredLanguage });

    if (!updatedUser) {
      return jsonError("User account not found", 404, undefined, rl.headers);
    }

    const user = { ...sessionUser, preferredLanguage: parsed.language };
    const response = jsonOk({ preferredLanguage: updatedUser.preferredLanguage }, 200, rl.headers);
    response.cookies.set({
      ...buildSessionCookieOptions(),
      value: await signSessionToken(user),
    });
    return response;
  } catch (error) {
    return handleRouteError(error);
  }
}

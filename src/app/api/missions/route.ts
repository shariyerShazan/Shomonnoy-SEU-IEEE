import { createMissionSchema } from "@/domain/schemas";
import { getSessionUser } from "@/lib/auth/session";
import {
  checkRateLimit,
  getClientIdentifier,
  handleRouteError,
  jsonError,
  jsonOk,
} from "@/lib/security/http";
import {
  createMissionForUser,
  getOverviewData,
} from "@/services/coordination.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { missions } = await getOverviewData();
    return jsonOk({ missions });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return jsonError("Authentication required", 401);
    }

    const rate = checkRateLimit(`mission:${user.id}:${getClientIdentifier(request)}`, 30, 60_000);
    if (!rate.allowed) {
      return jsonError("Rate limit exceeded. Try again shortly.", 429);
    }

    const body = await request.json();
    const parsed = createMissionSchema.parse(body);

    const result = await createMissionForUser(user, parsed);
    return jsonOk(result, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}

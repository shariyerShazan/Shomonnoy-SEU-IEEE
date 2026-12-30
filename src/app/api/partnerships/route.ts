import { createPartnershipSchema } from "@/domain/schemas";
import { getSessionUser } from "@/lib/auth/session";
import {
  checkRateLimit,
  getClientIdentifier,
  handleRouteError,
  jsonError,
  jsonOk,
} from "@/lib/security/http";
import {
  getOverviewData,
  requestPartnership,
} from "@/services/coordination.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { partnerships } = await getOverviewData();
    return jsonOk({ partnerships });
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

    const rate = checkRateLimit(
      `partnership:${user.id}:${getClientIdentifier(request)}`,
      30,
      60_000
    );
    if (!rate.allowed) {
      return jsonError("Rate limit exceeded.", 429);
    }

    const body = await request.json();
    const parsed = createPartnershipSchema.parse(body);
    const result = await requestPartnership(user, parsed);
    return jsonOk(result, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}

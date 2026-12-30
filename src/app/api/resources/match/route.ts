import type { ResourceCategory } from "@/domain/types";
import { getSessionUser } from "@/lib/auth/session";
import { handleRouteError, jsonError, jsonOk } from "@/lib/security/http";
import { matchResources } from "@/services/coordination.service";

export const dynamic = "force-dynamic";

const ALLOWED_CATEGORIES = new Set<string>([
  "ALL",
  "FOOD_WATER",
  "MEDICAL",
  "SHELTER_WINTER",
  "BOAT_RESCUE",
  "EDUCATION_TECH",
  "VOLUNTEER_TEAM",
  "OPEN_DATA",
]);

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const zoneId = searchParams.get("zoneId");
    const category = searchParams.get("category") ?? "ALL";

    if (!zoneId) {
      return jsonError("Query parameter 'zoneId' is required", 400);
    }
    if (!ALLOWED_CATEGORIES.has(category)) {
      return jsonError("Invalid resource category filter", 400);
    }

    const user = await getSessionUser();
    const matches = await matchResources(
      zoneId,
      category as ResourceCategory | "ALL",
      user?.organizationId ?? null
    );

    return jsonOk({ zoneId, category, matches });
  } catch (err) {
    return handleRouteError(err);
  }
}

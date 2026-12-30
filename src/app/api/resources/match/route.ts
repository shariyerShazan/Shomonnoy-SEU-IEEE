import type { ResourceCategory } from "@/domain/types";
import { getSessionUser } from "@/lib/auth/session";
import { CACHE_KEYS, getOrSetCache } from "@/lib/cache/redis";
import { enforceRateLimit, handleRouteError, jsonError, jsonOk } from "@/lib/security/http";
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
    const rl = await enforceRateLimit(request, "resource-match", 120, 60);
    if (rl.blockedResponse) return rl.blockedResponse;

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
    const orgScope = user?.organizationId ?? "public";
    const cacheKey = `${CACHE_KEYS.MATCH_PREFIX}${zoneId}:${category}:${orgScope}`;

    const cached = await getOrSetCache(cacheKey, 25, () =>
      matchResources(zoneId, category as ResourceCategory | "ALL", user?.organizationId ?? null)
    );

    return jsonOk(
      { zoneId, category, matches: cached.value },
      200,
      {
        ...rl.headers,
        "X-Cache": cached.status,
        "X-Cache-Backend": cached.backend,
      }
    );
  } catch (err) {
    return handleRouteError(err);
  }
}

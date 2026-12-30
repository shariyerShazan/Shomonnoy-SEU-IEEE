import { conflictCheckSchema } from "@/domain/schemas";
import { enforceRateLimit, handleRouteError, jsonOk } from "@/lib/security/http";
import { runMissionConflictCheck } from "@/services/coordination.service";

export async function POST(request: Request) {
  try {
    const rl = await enforceRateLimit(request, "conflict-check", 90, 60);
    if (rl.blockedResponse) return rl.blockedResponse;

    const body = await request.json();
    const parsed = conflictCheckSchema.parse(body);
    const analysis = await runMissionConflictCheck(parsed.zoneId, parsed.plannedUnits);
    return jsonOk({ analysis }, 200, rl.headers);
  } catch (err) {
    return handleRouteError(err);
  }
}

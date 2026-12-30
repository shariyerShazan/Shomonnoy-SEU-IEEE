import { conflictCheckSchema } from "@/domain/schemas";
import { handleRouteError, jsonOk } from "@/lib/security/http";
import { runMissionConflictCheck } from "@/services/coordination.service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = conflictCheckSchema.parse(body);
    const analysis = await runMissionConflictCheck(parsed.zoneId, parsed.plannedUnits);
    return jsonOk({ analysis });
  } catch (err) {
    return handleRouteError(err);
  }
}

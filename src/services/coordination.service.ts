import crypto from "crypto";
import { desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import {
  CACHE_KEYS,
  cacheDeleteKeys,
  cacheInvalidateByPrefix,
  getOrSetCache,
} from "@/lib/cache/redis";
import {
  analyzeMissionConflict,
  computeZoneCoverageSummaries,
  matchResourcesForZone,
} from "@/lib/coordination/engine";
import type {
  ResourceCategory,
  SessionUser,
  ZoneCoverageSummary,
} from "@/domain/types";

function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

export async function invalidateCoordinationCache() {
  await Promise.all([
    cacheDeleteKeys([CACHE_KEYS.OVERVIEW]),
    cacheInvalidateByPrefix(CACHE_KEYS.MATCH_PREFIX),
  ]);
}

export async function recordAuditLog(params: {
  actor: SessionUser | null;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
}) {
  const db = getDb();
  await db.insert(schema.auditLogs).values({
    id: newId("audit"),
    actorId: params.actor?.id ?? null,
    actorEmail: params.actor?.email ?? "system@shomonnoy.org",
    actorRole: params.actor?.role ?? "SYSTEM",
    action: params.action,
    entityType: params.entityType,
    entityId: params.entityId,
    details: params.details,
  });
}

export async function getCachedOverviewData() {
  return getOrSetCache(CACHE_KEYS.OVERVIEW, 25, getOverviewData);
}

export async function getOverviewData() {
  const db = getDb();
  const [zonesList, missionsList, reportsList, orgsList, resourcesList, partnershipsList] =
    await Promise.all([
      db.select().from(schema.zones),
      db.select().from(schema.missions).orderBy(desc(schema.missions.createdAt)),
      db.select().from(schema.fieldReports).orderBy(desc(schema.fieldReports.createdAt)),
      db.select().from(schema.organizations).orderBy(desc(schema.organizations.verified)),
      db.select().from(schema.resources).orderBy(desc(schema.resources.createdAt)),
      db.select().from(schema.partnerships).orderBy(desc(schema.partnerships.createdAt)),
    ]);

  const zoneSummaries = computeZoneCoverageSummaries(zonesList, missionsList, reportsList);

  const orgMap = new Map(orgsList.map((o) => [o.id, o]));
  const zoneMap = new Map(zonesList.map((z) => [z.id, z]));
  const resourceMap = new Map(resourcesList.map((r) => [r.id, r]));

  const criticalGapZones = zoneSummaries.filter((z) => z.statusBand === "CRITICAL_GAP").length;
  const overservedZones = zoneSummaries.filter((z) => z.statusBand === "OVERSERVED").length;
  const activePartnerships = partnershipsList.filter(
    (p) => p.status === "APPROVED" || p.status === "COMPLETED"
  ).length;
  const pendingPartnerships = partnershipsList.filter((p) => p.status === "PENDING").length;
  const totalHouseholdsAffected = zoneSummaries.reduce(
    (s, z) => s + z.estimatedAffectedHouseholds,
    0
  );
  const totalPlannedUnits = zoneSummaries.reduce((s, z) => s + z.totalPlannedUnits, 0);
  const totalDeliveredUnits = zoneSummaries.reduce((s, z) => s + z.totalDeliveredUnits, 0);
  const totalEffectiveNeed = zoneSummaries.reduce((s, z) => s + z.totalEffectiveNeed, 0);
  const redirectedMissions = missionsList.filter((m) => m.status === "REDIRECTED").length;

  const enrichedMissions = missionsList.map((m) => ({
    ...m,
    organizationName: orgMap.get(m.organizationId)?.name ?? "Unknown Org",
    organizationVerified: orgMap.get(m.organizationId)?.verified ?? false,
    zoneName: zoneMap.get(m.zoneId)?.name ?? "Unknown Zone",
    district: zoneMap.get(m.zoneId)?.district ?? "",
  }));

  const enrichedResources = resourcesList.map((r) => ({
    ...r,
    ownerOrgName: orgMap.get(r.ownerOrgId)?.name ?? "Unknown Org",
    ownerOrgVerified: orgMap.get(r.ownerOrgId)?.verified ?? false,
    stagedZoneName: zoneMap.get(r.zoneId)?.name ?? "Unknown Zone",
  }));

  const enrichedPartnerships = partnershipsList.map((p) => ({
    ...p,
    resourceTitle: resourceMap.get(p.resourceId)?.title ?? "Shared Resource",
    resourceUnit: resourceMap.get(p.resourceId)?.unit ?? "units",
    providerOrgName: orgMap.get(p.providerOrgId)?.name ?? "Unknown Org",
    requesterOrgName: orgMap.get(p.requesterOrgId)?.name ?? "Unknown Org",
    targetZoneName: zoneMap.get(p.targetZoneId)?.name ?? "Unknown Zone",
  }));

  const enrichedReports = reportsList.map((r) => ({
    ...r,
    zoneName: zoneMap.get(r.zoneId)?.name ?? "Unknown Zone",
    district: zoneMap.get(r.zoneId)?.district ?? "",
  }));

  return {
    kpis: {
      totalZones: zoneSummaries.length,
      criticalGapZones,
      overservedZones,
      verifiedOrganizations: orgsList.filter((o) => o.verified).length,
      pendingOrganizations: orgsList.filter((o) => !o.verified).length,
      activeMissions: missionsList.filter((m) => m.status === "ACTIVE" || m.status === "PLANNED")
        .length,
      redirectedMissions,
      activePartnerships,
      pendingPartnerships,
      totalShareableResources: resourcesList.length,
      totalHouseholdsAffected,
      totalEffectiveNeed,
      totalPlannedUnits,
      totalDeliveredUnits,
      overallCoveragePercent:
        totalEffectiveNeed > 0 ? Math.round((totalPlannedUnits / totalEffectiveNeed) * 100) : 0,
    },
    zones: zoneSummaries,
    missions: enrichedMissions,
    resources: enrichedResources,
    partnerships: enrichedPartnerships,
    organizations: orgsList,
    fieldReports: enrichedReports,
  };
}

export async function runMissionConflictCheck(zoneId: string, plannedUnits: number) {
  const { zones } = await getOverviewData();
  return analyzeMissionConflict(zoneId, plannedUnits, zones);
}

export async function createMissionForUser(
  actor: SessionUser,
  input: {
    title: string;
    zoneId: string;
    category: string;
    plannedUnits: number;
    volunteersAssigned: number;
    startDate: string;
    endDate: string;
    overrideOverlap?: boolean;
  }
) {
  if (actor.role !== "ORGANIZATION" && actor.role !== "ADMIN") {
    throw new Error("FORBIDDEN: Only Partner Organizations or Admins can launch missions.");
  }

  const db = getDb();
  const orgId = actor.organizationId ?? "org-haor";

  const [zoneExists] = await db
    .select()
    .from(schema.zones)
    .where(eq(schema.zones.id, input.zoneId))
    .limit(1);
  if (!zoneExists) {
    throw new Error("NOT_FOUND: Target zone does not exist.");
  }

  const conflict = await runMissionConflictCheck(input.zoneId, input.plannedUnits);

  const missionId = newId("mission");
  await db.insert(schema.missions).values({
    id: missionId,
    title: input.title,
    organizationId: orgId,
    zoneId: input.zoneId,
    category: input.category,
    plannedUnits: input.plannedUnits,
    deliveredUnits: 0,
    volunteersAssigned: input.volunteersAssigned,
    status: "ACTIVE",
    overlapFlag: conflict.duplicationRisk,
    overlapNotes: conflict.warningMessage,
    startDate: input.startDate,
    endDate: input.endDate,
    createdById: actor.id,
  });

  await recordAuditLog({
    actor,
    action: "MISSION_CREATED",
    entityType: "MISSION",
    entityId: missionId,
    details: `Launched "${input.title}" (${input.plannedUnits} units) in ${zoneExists.name}. Duplication risk: ${conflict.duplicationRisk}.`,
  });

  await invalidateCoordinationCache();
  return { missionId, conflict };
}

export async function redirectMissionToZone(
  actor: SessionUser,
  missionId: string,
  targetZoneId: string,
  reason?: string
) {
  if (actor.role !== "ORGANIZATION" && actor.role !== "ADMIN") {
    throw new Error("FORBIDDEN: Only Partner Organizations or Admins can redirect missions.");
  }

  const db = getDb();
  const [mission] = await db
    .select()
    .from(schema.missions)
    .where(eq(schema.missions.id, missionId))
    .limit(1);
  if (!mission) {
    throw new Error("NOT_FOUND: Mission not found.");
  }
  if (actor.role === "ORGANIZATION" && mission.organizationId !== actor.organizationId) {
    throw new Error("FORBIDDEN: You can only redirect missions owned by your organization.");
  }

  const [targetZone] = await db
    .select()
    .from(schema.zones)
    .where(eq(schema.zones.id, targetZoneId))
    .limit(1);
  if (!targetZone) {
    throw new Error("NOT_FOUND: Target zone not found.");
  }

  const conflict = await runMissionConflictCheck(targetZoneId, mission.plannedUnits);

  await db
    .update(schema.missions)
    .set({
      zoneId: targetZoneId,
      overlapFlag: conflict.duplicationRisk,
      overlapNotes:
        reason?.trim() ||
        `Redirected from overserved cluster to high-gap zone ${targetZone.name}.`,
    })
    .where(eq(schema.missions.id, missionId));

  await recordAuditLog({
    actor,
    action: "MISSION_REDIRECTED",
    entityType: "MISSION",
    entityId: missionId,
    details: `Redirected mission "${mission.title}" to ${targetZone.name} to eliminate aid overlap.`,
  });

  await invalidateCoordinationCache();
  return { missionId, targetZoneName: targetZone.name, conflict };
}

export async function createShareableResource(
  actor: SessionUser,
  input: {
    title: string;
    zoneId: string;
    category: string;
    quantityTotal: number;
    unit: string;
    description: string;
  }
) {
  if (actor.role !== "ORGANIZATION" && actor.role !== "ADMIN") {
    throw new Error("FORBIDDEN: Only Organizations or Admins can list shareable resources.");
  }

  const db = getDb();
  const ownerOrgId = actor.organizationId ?? "org-haor";
  const [zone] = await db
    .select()
    .from(schema.zones)
    .where(eq(schema.zones.id, input.zoneId))
    .limit(1);
  if (!zone) {
    throw new Error("NOT_FOUND: Staging zone not found.");
  }

  const resourceId = newId("res");
  await db.insert(schema.resources).values({
    id: resourceId,
    title: input.title,
    ownerOrgId,
    zoneId: input.zoneId,
    category: input.category,
    quantityTotal: input.quantityTotal,
    quantityAvailable: input.quantityTotal,
    unit: input.unit,
    status: "AVAILABLE",
    description: input.description,
  });

  await recordAuditLog({
    actor,
    action: "RESOURCE_SHARED",
    entityType: "RESOURCE",
    entityId: resourceId,
    details: `Listed ${input.quantityTotal} ${input.unit} of "${input.title}" staged at ${zone.name}.`,
  });

  await invalidateCoordinationCache();
  return { resourceId };
}

export async function matchResources(
  targetZoneId: string,
  category: ResourceCategory | "ALL",
  requesterOrgId: string | null
) {
  const db = getDb();
  const [zonesList, resourcesList, orgsList] = await Promise.all([
    db.select().from(schema.zones),
    db.select().from(schema.resources),
    db.select().from(schema.organizations),
  ]);

  const zoneMap = new Map(zonesList.map((z) => [z.id, z]));
  const orgMap = new Map(orgsList.map((o) => [o.id, o]));
  const targetZone = zoneMap.get(targetZoneId);
  if (!targetZone) {
    throw new Error("NOT_FOUND: Target zone not found.");
  }

  const inputs = resourcesList.map((r) => {
    const staged = zoneMap.get(r.zoneId);
    const org = orgMap.get(r.ownerOrgId);
    return {
      id: r.id,
      title: r.title,
      ownerOrgId: r.ownerOrgId,
      ownerOrgName: org?.name ?? "Unknown Org",
      ownerOrgVerified: org?.verified ?? false,
      zoneId: r.zoneId,
      stagedZoneName: staged?.name ?? "Bangladesh Hub",
      stagedLat: staged?.lat ?? 23.78,
      stagedLng: staged?.lng ?? 90.41,
      category: r.category,
      quantityAvailable: r.quantityAvailable,
      unit: r.unit,
      status: r.status,
    };
  });

  return matchResourcesForZone(targetZone, category, requesterOrgId, inputs);
}

export async function requestPartnership(
  actor: SessionUser,
  input: {
    resourceId: string;
    targetZoneId: string;
    missionId?: string | null;
    requestedQuantity: number;
    purpose: string;
  }
) {
  if (actor.role !== "ORGANIZATION" && actor.role !== "ADMIN") {
    throw new Error("FORBIDDEN: Only Partner Organizations can request joint resource sharing.");
  }
  const requesterOrgId = actor.organizationId ?? "org-seu";

  const db = getDb();
  const [resource] = await db
    .select()
    .from(schema.resources)
    .where(eq(schema.resources.id, input.resourceId))
    .limit(1);
  if (!resource) {
    throw new Error("NOT_FOUND: Resource not found.");
  }
  if (resource.ownerOrgId === requesterOrgId) {
    throw new Error("CONFLICT: You cannot request your own organization's resource.");
  }
  if (input.requestedQuantity > resource.quantityAvailable) {
    throw new Error(
      `CONFLICT: Requested quantity (${input.requestedQuantity}) exceeds available stock (${resource.quantityAvailable} ${resource.unit}).`
    );
  }

  const partnershipId = newId("part");
  await db.insert(schema.partnerships).values({
    id: partnershipId,
    resourceId: resource.id,
    providerOrgId: resource.ownerOrgId,
    requesterOrgId,
    targetZoneId: input.targetZoneId,
    missionId: input.missionId ?? null,
    requestedQuantity: input.requestedQuantity,
    purpose: input.purpose,
    status: "PENDING",
    decisionNote: null,
  });

  await recordAuditLog({
    actor,
    action: "PARTNERSHIP_REQUESTED",
    entityType: "PARTNERSHIP",
    entityId: partnershipId,
    details: `Requested ${input.requestedQuantity} ${resource.unit} of "${resource.title}" for joint mission.`,
  });

  await invalidateCoordinationCache();
  return { partnershipId };
}

export async function decidePartnership(
  actor: SessionUser,
  partnershipId: string,
  status: "APPROVED" | "DECLINED" | "COMPLETED",
  decisionNote: string
) {
  if (actor.role !== "ORGANIZATION" && actor.role !== "ADMIN") {
    throw new Error("FORBIDDEN: Only the provider organization or Admin can update partnership status.");
  }

  const db = getDb();
  const [partnership] = await db
    .select()
    .from(schema.partnerships)
    .where(eq(schema.partnerships.id, partnershipId))
    .limit(1);
  if (!partnership) {
    throw new Error("NOT_FOUND: Partnership record not found.");
  }

  // Object-level authorization (IDOR protection)
  if (actor.role === "ORGANIZATION" && partnership.providerOrgId !== actor.organizationId) {
    throw new Error("FORBIDDEN: Only the resource-owning organization can approve or decline this request.");
  }

  if (status === "APPROVED" && partnership.status === "PENDING") {
    const [resource] = await db
      .select()
      .from(schema.resources)
      .where(eq(schema.resources.id, partnership.resourceId))
      .limit(1);
    if (!resource) {
      throw new Error("NOT_FOUND: Associated resource no longer exists.");
    }
    if (partnership.requestedQuantity > resource.quantityAvailable) {
      throw new Error("CONFLICT: Insufficient remaining stock to approve this request.");
    }

    const nextAvailable = resource.quantityAvailable - partnership.requestedQuantity;
    const nextResourceStatus =
      nextAvailable === 0
        ? "ALLOCATED"
        : nextAvailable < resource.quantityTotal
          ? "PARTIALLY_SHARED"
          : "AVAILABLE";

    await db
      .update(schema.resources)
      .set({
        quantityAvailable: nextAvailable,
        status: nextResourceStatus,
      })
      .where(eq(schema.resources.id, resource.id));
  }

  await db
    .update(schema.partnerships)
    .set({
      status,
      decisionNote: decisionNote || null,
      updatedAt: new Date(),
    })
    .where(eq(schema.partnerships.id, partnershipId));

  await recordAuditLog({
    actor,
    action: `PARTNERSHIP_${status}`,
    entityType: "PARTNERSHIP",
    entityId: partnershipId,
    details: `Marked partnership ${partnershipId} as ${status}. ${decisionNote}`.trim(),
  });

  await invalidateCoordinationCache();
  return { partnershipId, status };
}

export async function submitFieldReport(
  actor: SessionUser,
  input: {
    zoneId: string;
    missionId?: string | null;
    reportType: "NEED_ASSESSMENT" | "DELIVERY_CHECKIN";
    urgentCategory: string;
    reportedGapUnits: number;
    verifiedDeliveredUnits: number;
    summary: string;
  }
) {
  if (actor.role !== "FIELD_COORDINATOR" && actor.role !== "ADMIN") {
    throw new Error("FORBIDDEN: Only Field Coordinators or Admins can submit ground-truth reports.");
  }

  const db = getDb();
  const [zone] = await db
    .select()
    .from(schema.zones)
    .where(eq(schema.zones.id, input.zoneId))
    .limit(1);
  if (!zone) {
    throw new Error("NOT_FOUND: Zone not found.");
  }

  const reportId = newId("rep");
  await db.insert(schema.fieldReports).values({
    id: reportId,
    reporterId: actor.id,
    zoneId: input.zoneId,
    missionId: input.missionId ?? null,
    reportType: input.reportType,
    urgentCategory: input.urgentCategory,
    reportedGapUnits: input.reportType === "NEED_ASSESSMENT" ? input.reportedGapUnits : 0,
    verifiedDeliveredUnits:
      input.reportType === "DELIVERY_CHECKIN" ? input.verifiedDeliveredUnits : 0,
    summary: input.summary,
  });

  // If this is a delivery check-in tied to a mission, increment verified delivered units!
  if (
    input.reportType === "DELIVERY_CHECKIN" &&
    input.missionId &&
    input.verifiedDeliveredUnits > 0
  ) {
    const [mission] = await db
      .select()
      .from(schema.missions)
      .where(eq(schema.missions.id, input.missionId))
      .limit(1);
    if (mission) {
      const updatedDelivered = Math.min(
        mission.plannedUnits,
        mission.deliveredUnits + input.verifiedDeliveredUnits
      );
      await db
        .update(schema.missions)
        .set({
          deliveredUnits: updatedDelivered,
          status: updatedDelivered >= mission.plannedUnits ? "COMPLETED" : mission.status,
        })
        .where(eq(schema.missions.id, mission.id));
    }
  }

  await recordAuditLog({
    actor,
    action: "FIELD_REPORT_SUBMITTED",
    entityType: "FIELD_REPORT",
    entityId: reportId,
    details: `${input.reportType} submitted for ${zone.name} (gap: ${input.reportedGapUnits}, delivered: ${input.verifiedDeliveredUnits}).`,
  });

  await invalidateCoordinationCache();
  return { reportId };
}

export async function verifyOrganizationByAdmin(
  actor: SessionUser,
  orgId: string,
  verified: boolean
) {
  if (actor.role !== "ADMIN") {
    throw new Error("FORBIDDEN: Only Platform Admins can verify or revoke organizations.");
  }

  const db = getDb();
  const [org] = await db
    .select()
    .from(schema.organizations)
    .where(eq(schema.organizations.id, orgId))
    .limit(1);
  if (!org) {
    throw new Error("NOT_FOUND: Organization not found.");
  }

  await db
    .update(schema.organizations)
    .set({
      verified,
      verifiedAt: verified ? new Date() : null,
    })
    .where(eq(schema.organizations.id, orgId));

  await recordAuditLog({
    actor,
    action: verified ? "ORG_VERIFIED" : "ORG_UNVERIFIED",
    entityType: "ORGANIZATION",
    entityId: orgId,
    details: `${verified ? "Verified" : "Revoked verification for"} ${org.name}.`,
  });

  await invalidateCoordinationCache();
  return { orgId, verified };
}

export async function getAuditLogs(actor: SessionUser, limit = 40) {
  if (actor.role !== "ADMIN") {
    throw new Error("FORBIDDEN: Only Platform Admins can inspect governance audit logs.");
  }
  const db = getDb();
  return db
    .select()
    .from(schema.auditLogs)
    .orderBy(desc(schema.auditLogs.createdAt))
    .limit(limit);
}

export function buildZonesCsv(zones: ZoneCoverageSummary[], escapeCell: (v: string | number | boolean | null | undefined) => string): string {
  const headers = [
    "Zone ID",
    "Zone Name",
    "District",
    "Division",
    "Crisis Type",
    "Accessibility",
    "Affected Households",
    "Total Effective Need Units",
    "Planned Aid Units",
    "Delivered Aid Units",
    "Coverage %",
    "Gap Severity Score (0-100)",
    "Active Missions",
    "Participating Orgs",
    "Duplication Risk",
    "Status Band",
  ];
  const rows = zones.map((z) => [
    z.zoneId,
    z.name,
    z.district,
    z.division,
    z.crisisType,
    z.accessibilityLevel,
    z.estimatedAffectedHouseholds,
    z.totalEffectiveNeed,
    z.totalPlannedUnits,
    z.totalDeliveredUnits,
    z.coveragePercent,
    z.gapSeverityScore,
    z.activeMissionCount,
    z.participatingOrgCount,
    z.duplicationRisk,
    z.statusBand,
  ]);
  return [headers, ...rows].map((row) => row.map(escapeCell).join(",")).join("\n");
}

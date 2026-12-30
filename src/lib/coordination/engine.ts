import type {
  AccessibilityLevel,
  CrisisType,
  MissionConflictAnalysis,
  OverlapLevel,
  RedirectSuggestion,
  ResourceCategory,
  ResourceMatchCandidate,
  ZoneCoverageSummary,
} from "@/domain/types";

export interface ZoneInput {
  id: string;
  name: string;
  district: string;
  division: string;
  lat: number;
  lng: number;
  svgX: number;
  svgY: number;
  crisisType: string;
  accessibilityLevel: string;
  estimatedAffectedHouseholds: number;
  baselineNeedUnits: number;
}

export interface MissionInput {
  id: string;
  organizationId: string;
  zoneId: string;
  category: string;
  plannedUnits: number;
  deliveredUnits: number;
  status: string;
}

export interface FieldReportInput {
  zoneId: string;
  reportType: string;
  reportedGapUnits: number;
  verifiedDeliveredUnits: number;
}

export interface ResourceInput {
  id: string;
  title: string;
  ownerOrgId: string;
  ownerOrgName: string;
  ownerOrgVerified: boolean;
  zoneId: string;
  stagedZoneName: string;
  stagedLat: number;
  stagedLng: number;
  category: string;
  quantityAvailable: number;
  unit: string;
  status: string;
}

/**
 * Great-circle Haversine distance between two coordinates in kilometers.
 */
export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

/**
 * Computes live coverage, gap severity (0-100), and duplication risk for all zones.
 */
export function computeZoneCoverageSummaries(
  zonesList: ZoneInput[],
  missionsList: MissionInput[],
  reportsList: FieldReportInput[]
): ZoneCoverageSummary[] {
  return zonesList
    .map((zone) => {
      const zoneMissions = missionsList.filter(
        (m) => m.zoneId === zone.id && m.status !== "REDIRECTED"
      );
      const zoneNeedReports = reportsList.filter(
        (r) => r.zoneId === zone.id && r.reportType === "NEED_ASSESSMENT"
      );

      const fieldReportedGapUnits = zoneNeedReports.reduce(
        (sum, r) => sum + Math.max(0, r.reportedGapUnits),
        0
      );
      const totalEffectiveNeed = Math.max(
        1,
        zone.baselineNeedUnits + fieldReportedGapUnits
      );

      const totalPlannedUnits = zoneMissions.reduce(
        (sum, m) => sum + Math.max(0, m.plannedUnits),
        0
      );
      const totalDeliveredUnits = zoneMissions.reduce(
        (sum, m) => sum + Math.max(0, m.deliveredUnits),
        0
      );
      const uniqueOrgs = new Set(zoneMissions.map((m) => m.organizationId));

      const coverageRatio = totalPlannedUnits / totalEffectiveNeed;
      const coveragePercent = Math.round(coverageRatio * 100);

      // Remote chars get a small urgency multiplier in gap severity
      const accessBonus =
        zone.accessibilityLevel === "REMOTE_CHAR"
          ? 12
          : zone.accessibilityLevel === "MODERATE"
            ? 5
            : 0;

      const rawUnmetScore = Math.max(0, (1 - Math.min(coverageRatio, 1)) * 88);
      const gapSeverityScore = Math.min(100, Math.round(rawUnmetScore + (coverageRatio < 0.8 ? accessBonus : 0)));

      let duplicationRisk: OverlapLevel = "NONE";
      if (coverageRatio >= 1.15 || (zoneMissions.length >= 3 && coverageRatio >= 1.0)) {
        duplicationRisk = "HIGH";
      } else if (coverageRatio >= 0.95 && zoneMissions.length >= 2) {
        duplicationRisk = "MODERATE";
      }

      let statusBand: ZoneCoverageSummary["statusBand"] = "BALANCED";
      if (coveragePercent < 35) {
        statusBand = "CRITICAL_GAP";
      } else if (coveragePercent < 70) {
        statusBand = "UNDERSERVED";
      } else if (coveragePercent > 110) {
        statusBand = "OVERSERVED";
      }

      return {
        zoneId: zone.id,
        name: zone.name,
        district: zone.district,
        division: zone.division,
        lat: zone.lat,
        lng: zone.lng,
        svgX: zone.svgX,
        svgY: zone.svgY,
        crisisType: zone.crisisType as CrisisType,
        accessibilityLevel: zone.accessibilityLevel as AccessibilityLevel,
        estimatedAffectedHouseholds: zone.estimatedAffectedHouseholds,
        baselineNeedUnits: zone.baselineNeedUnits,
        fieldReportedGapUnits,
        totalEffectiveNeed,
        totalPlannedUnits,
        totalDeliveredUnits,
        activeMissionCount: zoneMissions.length,
        participatingOrgCount: uniqueOrgs.size,
        coverageRatio: Math.round(coverageRatio * 1000) / 1000,
        coveragePercent,
        gapSeverityScore,
        duplicationRisk,
        statusBand,
      };
    })
    .sort((a, b) => b.gapSeverityScore - a.gapSeverityScore);
}

/**
 * Pre-flight duplicate-effort conflict analyzer for a proposed mission.
 * Detects overlap and ranks nearby underserved zones to redirect aid efficiently.
 */
export function analyzeMissionConflict(
  targetZoneId: string,
  proposedPlannedUnits: number,
  summaries: ZoneCoverageSummary[]
): MissionConflictAnalysis {
  const target = summaries.find((z) => z.zoneId === targetZoneId);
  if (!target) {
    throw new Error(`Unknown zoneId: ${targetZoneId}`);
  }

  const projectedPlanned = target.totalPlannedUnits + Math.max(0, proposedPlannedUnits);
  const projectedRatio = projectedPlanned / target.totalEffectiveNeed;
  const projectedCoveragePercent = Math.round(projectedRatio * 100);

  let duplicationRisk: OverlapLevel = "NONE";
  if (projectedRatio >= 1.15 || (target.activeMissionCount >= 2 && projectedRatio >= 1.05)) {
    duplicationRisk = "HIGH";
  } else if (projectedRatio >= 0.95 && target.activeMissionCount >= 1) {
    duplicationRisk = "MODERATE";
  }

  const suggestions: RedirectSuggestion[] = [];
  if (duplicationRisk !== "NONE") {
    const candidates = summaries
      .filter((z) => z.zoneId !== target.zoneId && z.coveragePercent < 65)
      .map((z) => {
        const distanceKm = haversineDistanceKm(target.lat, target.lng, z.lat, z.lng);
        const remainingNeedUnits = Math.max(0, z.totalEffectiveNeed - z.totalPlannedUnits);
        const estimatedAdditionalHouseholdsHelped = Math.min(
          proposedPlannedUnits,
          remainingNeedUnits
        );
        // Priority score favors high gap severity + shorter distance
        const rankScore = z.gapSeverityScore * 1.4 - distanceKm * 0.28;
        return {
          suggestion: {
            targetZoneId: z.zoneId,
            targetZoneName: z.name,
            district: z.district,
            distanceKm,
            currentCoveragePercent: z.coveragePercent,
            gapSeverityScore: z.gapSeverityScore,
            remainingNeedUnits,
            estimatedAdditionalHouseholdsHelped,
          },
          rankScore,
        };
      })
      .sort((a, b) => b.rankScore - a.rankScore)
      .slice(0, 3)
      .map((c) => c.suggestion);

    suggestions.push(...candidates);
  }

  let warningMessage: string | null = null;
  if (duplicationRisk === "HIGH") {
    warningMessage = `High Duplication Alert: ${target.name} already has ${target.activeMissionCount} active mission(s) at ${target.coveragePercent}% coverage. Adding ${proposedPlannedUnits} units pushes coverage to ${projectedCoveragePercent}%, creating surplus overlap while nearby zones face critical gaps.`;
  } else if (duplicationRisk === "MODERATE") {
    warningMessage = `Moderate Overlap Notice: ${target.name} will reach ${projectedCoveragePercent}% coverage with ${target.activeMissionCount + 1} organizations operating there. Consider coordinating jointly or redirecting part of the aid.`;
  }

  return {
    zoneId: target.zoneId,
    zoneName: target.name,
    currentCoveragePercent: target.coveragePercent,
    projectedCoveragePercent,
    existingMissionCount: target.activeMissionCount,
    duplicationRisk,
    warningMessage,
    suggestions,
  };
}

/**
 * Matches available cross-org shareable resources to a target zone & needed category.
 */
export function matchResourcesForZone(
  targetZone: Pick<ZoneInput, "id" | "lat" | "lng">,
  desiredCategory: ResourceCategory | "ALL",
  requesterOrgId: string | null,
  resourcesList: ResourceInput[]
): ResourceMatchCandidate[] {
  return resourcesList
    .filter(
      (r) =>
        r.quantityAvailable > 0 &&
        r.status !== "ALLOCATED" &&
        (requesterOrgId ? r.ownerOrgId !== requesterOrgId : true)
    )
    .map((r) => {
      const distanceKm = haversineDistanceKm(
        targetZone.lat,
        targetZone.lng,
        r.stagedLat,
        r.stagedLng
      );
      const reasons: string[] = [];
      let score = 20;

      if (desiredCategory === "ALL" || r.category === desiredCategory) {
        score += 38;
        reasons.push("Exact resource category match");
      } else if (r.category === "VOLUNTEER_TEAM" || r.category === "BOAT_RESCUE") {
        score += 18;
        reasons.push("Cross-mission logistical support");
      }

      if (distanceKm <= 60) {
        score += 24;
        reasons.push(`Close staging hub (${distanceKm} km away)`);
      } else if (distanceKm <= 160) {
        score += 14;
        reasons.push(`Regional staging hub (${distanceKm} km away)`);
      } else {
        score += 5;
        reasons.push(`National network transfer (${distanceKm} km)`);
      }

      if (r.ownerOrgVerified) {
        score += 10;
        reasons.push("Verified partner organization");
      }

      if (r.quantityAvailable >= 50) {
        score += 8;
        reasons.push("High available stock");
      } else if (r.quantityAvailable >= 10) {
        score += 4;
      }

      return {
        resourceId: r.id,
        resourceTitle: r.title,
        ownerOrgId: r.ownerOrgId,
        ownerOrgName: r.ownerOrgName,
        ownerOrgVerified: r.ownerOrgVerified,
        category: r.category as ResourceCategory,
        quantityAvailable: r.quantityAvailable,
        unit: r.unit,
        stagedZoneName: r.stagedZoneName,
        distanceKm,
        compatibilityScore: Math.min(100, Math.round(score)),
        matchReasons: reasons,
      };
    })
    .sort((a, b) => b.compatibilityScore - a.compatibilityScore);
}

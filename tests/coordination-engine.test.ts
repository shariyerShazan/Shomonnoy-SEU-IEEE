import { describe, expect, it } from "vitest";
import {
  analyzeMissionConflict,
  computeZoneCoverageSummaries,
  haversineDistanceKm,
  matchResourcesForZone,
  type FieldReportInput,
  type MissionInput,
  type ResourceInput,
  type ZoneInput,
} from "@/lib/coordination/engine";

const SAMPLE_ZONES: ZoneInput[] = [
  {
    id: "zone-sunamganj-sadar",
    name: "Sunamganj Sadar",
    district: "Sunamganj",
    division: "Sylhet",
    lat: 25.07,
    lng: 91.4,
    svgX: 341,
    svgY: 187,
    crisisType: "FLOOD_RELIEF",
    accessibilityLevel: "EASY",
    estimatedAffectedHouseholds: 1100,
    baselineNeedUnits: 900,
  },
  {
    id: "zone-tahirpur",
    name: "Tahirpur Haor",
    district: "Sunamganj",
    division: "Sylhet",
    lat: 25.1,
    lng: 91.18,
    svgX: 316,
    svgY: 175,
    crisisType: "FLOOD_RELIEF",
    accessibilityLevel: "REMOTE_CHAR",
    estimatedAffectedHouseholds: 1450,
    baselineNeedUnits: 1200,
  },
  {
    id: "zone-bandarban-thanchi",
    name: "Thanchi Remote Hills",
    district: "Bandarban",
    division: "Chattogram",
    lat: 21.79,
    lng: 92.42,
    svgX: 430,
    svgY: 492,
    crisisType: "MEDICAL_CAMP",
    accessibilityLevel: "REMOTE_CHAR",
    estimatedAffectedHouseholds: 900,
    baselineNeedUnits: 800,
  },
];

const SAMPLE_MISSIONS: MissionInput[] = [
  {
    id: "m-1",
    organizationId: "org-a",
    zoneId: "zone-sunamganj-sadar",
    category: "FOOD_WATER",
    plannedUnits: 600,
    deliveredUnits: 500,
    status: "ACTIVE",
  },
  {
    id: "m-2",
    organizationId: "org-b",
    zoneId: "zone-sunamganj-sadar",
    category: "FOOD_WATER",
    plannedUnits: 500,
    deliveredUnits: 300,
    status: "ACTIVE",
  },
  {
    id: "m-3",
    organizationId: "org-a",
    zoneId: "zone-tahirpur",
    category: "BOAT_RESCUE",
    plannedUnits: 250,
    deliveredUnits: 150,
    status: "ACTIVE",
  },
  {
    id: "m-redirected",
    organizationId: "org-c",
    zoneId: "zone-tahirpur",
    category: "FOOD_WATER",
    plannedUnits: 999,
    deliveredUnits: 0,
    status: "REDIRECTED",
  },
];

const SAMPLE_REPORTS: FieldReportInput[] = [
  {
    zoneId: "zone-tahirpur",
    reportType: "NEED_ASSESSMENT",
    reportedGapUnits: 200,
    verifiedDeliveredUnits: 0,
  },
];

describe("Shomonnoy Coordination Engine", () => {
  it("computes accurate Haversine distances between Bangladesh zones", () => {
    const dist = haversineDistanceKm(25.07, 91.4, 25.1, 91.18);
    expect(dist).toBeGreaterThan(20);
    expect(dist).toBeLessThan(26);
    expect(haversineDistanceKm(25.07, 91.4, 25.07, 91.4)).toBe(0);
  });

  it("correctly computes coverage percentages, ignores redirected missions, and adds field gaps", () => {
    const summaries = computeZoneCoverageSummaries(
      SAMPLE_ZONES,
      SAMPLE_MISSIONS,
      SAMPLE_REPORTS
    );

    const sunamganj = summaries.find((z) => z.zoneId === "zone-sunamganj-sadar")!;
    const tahirpur = summaries.find((z) => z.zoneId === "zone-tahirpur")!;
    const thanchi = summaries.find((z) => z.zoneId === "zone-bandarban-thanchi")!;

    // Sunamganj: 1100 / 900 = 122% -> OVERSERVED + HIGH duplication risk
    expect(sunamganj.coveragePercent).toBe(122);
    expect(sunamganj.statusBand).toBe("OVERSERVED");
    expect(sunamganj.duplicationRisk).toBe("HIGH");

    // Tahirpur: 250 / (1200 + 200) = 18% -> CRITICAL_GAP (redirected mission ignored!)
    expect(tahirpur.totalEffectiveNeed).toBe(1400);
    expect(tahirpur.totalPlannedUnits).toBe(250);
    expect(tahirpur.coveragePercent).toBe(18);
    expect(tahirpur.statusBand).toBe("CRITICAL_GAP");

    // Thanchi: 0 / 800 = 0% -> sorted first with highest gap severity score (100)
    expect(thanchi.coveragePercent).toBe(0);
    expect(thanchi.gapSeverityScore).toBe(100);
    expect(summaries[0].zoneId).toBe("zone-bandarban-thanchi");
  });

  it("flags HIGH duplication risk and recommends nearby Tahirpur Haor before distant zones", () => {
    const summaries = computeZoneCoverageSummaries(
      SAMPLE_ZONES,
      SAMPLE_MISSIONS,
      SAMPLE_REPORTS
    );

    const analysis = analyzeMissionConflict("zone-sunamganj-sadar", 300, summaries);
    expect(analysis.duplicationRisk).toBe("HIGH");
    expect(analysis.projectedCoveragePercent).toBe(156);
    expect(analysis.warningMessage).toContain("High Duplication Alert");
    expect(analysis.suggestions.length).toBeGreaterThanOrEqual(2);
    // Tahirpur is ~22 km away vs Thanchi ~380 km away -> Tahirpur should rank #1
    expect(analysis.suggestions[0].targetZoneId).toBe("zone-tahirpur");
    expect(analysis.suggestions[0].estimatedAdditionalHouseholdsHelped).toBe(300);
  });

  it("returns NONE duplication risk when launching aid into an underserved critical zone", () => {
    const summaries = computeZoneCoverageSummaries(
      SAMPLE_ZONES,
      SAMPLE_MISSIONS,
      SAMPLE_REPORTS
    );
    const analysis = analyzeMissionConflict("zone-tahirpur", 200, summaries);
    expect(analysis.duplicationRisk).toBe("NONE");
    expect(analysis.warningMessage).toBeNull();
    expect(analysis.suggestions).toHaveLength(0);
  });

  it("matches nearby verified partner resources while excluding own-org and empty stock", () => {
    const resources: ResourceInput[] = [
      {
        id: "r-own",
        title: "Requester Own Boats",
        ownerOrgId: "org-requester",
        ownerOrgName: "Requester Org",
        ownerOrgVerified: true,
        zoneId: "zone-tahirpur",
        stagedZoneName: "Tahirpur Haor",
        stagedLat: 25.1,
        stagedLng: 91.18,
        category: "BOAT_RESCUE",
        quantityAvailable: 5,
        unit: "boats",
        status: "AVAILABLE",
      },
      {
        id: "r-near-match",
        title: "Nearby Verified Rescue Boats",
        ownerOrgId: "org-haor",
        ownerOrgName: "Haor Relief Network",
        ownerOrgVerified: true,
        zoneId: "zone-sunamganj-sadar",
        stagedZoneName: "Sunamganj Sadar",
        stagedLat: 25.07,
        stagedLng: 91.4,
        category: "BOAT_RESCUE",
        quantityAvailable: 6,
        unit: "boats",
        status: "AVAILABLE",
      },
      {
        id: "r-far-other",
        title: "Distant Unverified Blankets",
        ownerOrgId: "org-far",
        ownerOrgName: "Far Collective",
        ownerOrgVerified: false,
        zoneId: "zone-bandarban-thanchi",
        stagedZoneName: "Thanchi Remote Hills",
        stagedLat: 21.79,
        stagedLng: 92.42,
        category: "SHELTER_WINTER",
        quantityAvailable: 100,
        unit: "blankets",
        status: "AVAILABLE",
      },
      {
        id: "r-empty",
        title: "Exhausted Stock",
        ownerOrgId: "org-haor",
        ownerOrgName: "Haor Relief Network",
        ownerOrgVerified: true,
        zoneId: "zone-sunamganj-sadar",
        stagedZoneName: "Sunamganj Sadar",
        stagedLat: 25.07,
        stagedLng: 91.4,
        category: "BOAT_RESCUE",
        quantityAvailable: 0,
        unit: "boats",
        status: "ALLOCATED",
      },
    ];

    const matches = matchResourcesForZone(
      SAMPLE_ZONES[1],
      "BOAT_RESCUE",
      "org-requester",
      resources
    );

    expect(matches).toHaveLength(2);
    expect(matches[0].resourceId).toBe("r-near-match");
    expect(matches[0].compatibilityScore).toBeGreaterThan(matches[1].compatibilityScore);
  });
});

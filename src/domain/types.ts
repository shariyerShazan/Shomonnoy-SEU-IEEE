export type UserRole = "ADMIN" | "ORGANIZATION" | "FIELD_COORDINATOR" | "OBSERVER";
export type Language = "en" | "bn";

export type OrgType =
  | "NGO"
  | "UNIVERSITY_CLUB"
  | "CORPORATE_CSR"
  | "COMMUNITY_GROUP"
  | "GOV_LIAISON";

export type CrisisType =
  | "FLOOD_RELIEF"
  | "WINTER_AID"
  | "MEDICAL_CAMP"
  | "SHELTER_WASH"
  | "EDUCATION_RECOVERY";

export type ResourceCategory =
  | "FOOD_WATER"
  | "MEDICAL"
  | "SHELTER_WINTER"
  | "BOAT_RESCUE"
  | "EDUCATION_TECH"
  | "VOLUNTEER_TEAM"
  | "OPEN_DATA";

export type MissionStatus = "PLANNED" | "ACTIVE" | "COMPLETED" | "REDIRECTED";
export type OverlapLevel = "NONE" | "MODERATE" | "HIGH";
export type ResourceStatus = "AVAILABLE" | "PARTIALLY_SHARED" | "ALLOCATED";
export type PartnershipStatus = "PENDING" | "APPROVED" | "DECLINED" | "COMPLETED";
export type FieldReportType = "NEED_ASSESSMENT" | "DELIVERY_CHECKIN";
export type AccessibilityLevel = "EASY" | "MODERATE" | "REMOTE_CHAR";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  organizationId: string | null;
  organizationName: string | null;
  preferredLanguage: Language;
}

export interface ZoneCoverageSummary {
  zoneId: string;
  name: string;
  district: string;
  division: string;
  lat: number;
  lng: number;
  svgX: number;
  svgY: number;
  crisisType: CrisisType;
  accessibilityLevel: AccessibilityLevel;
  estimatedAffectedHouseholds: number;
  baselineNeedUnits: number;
  fieldReportedGapUnits: number;
  totalEffectiveNeed: number;
  totalPlannedUnits: number;
  totalDeliveredUnits: number;
  activeMissionCount: number;
  participatingOrgCount: number;
  coverageRatio: number; // e.g., 0.25 = 25%, 1.28 = 128%
  coveragePercent: number;
  gapSeverityScore: number; // 0 to 100 (higher = more critically underserved)
  duplicationRisk: OverlapLevel;
  statusBand: "CRITICAL_GAP" | "UNDERSERVED" | "BALANCED" | "OVERSERVED";
}

export interface RedirectSuggestion {
  targetZoneId: string;
  targetZoneName: string;
  district: string;
  distanceKm: number;
  currentCoveragePercent: number;
  gapSeverityScore: number;
  remainingNeedUnits: number;
  estimatedAdditionalHouseholdsHelped: number;
}

export interface MissionConflictAnalysis {
  zoneId: string;
  zoneName: string;
  currentCoveragePercent: number;
  projectedCoveragePercent: number;
  existingMissionCount: number;
  duplicationRisk: OverlapLevel;
  warningMessage: string | null;
  suggestions: RedirectSuggestion[];
}

export interface ResourceMatchCandidate {
  resourceId: string;
  resourceTitle: string;
  ownerOrgId: string;
  ownerOrgName: string;
  ownerOrgVerified: boolean;
  category: ResourceCategory;
  quantityAvailable: number;
  unit: string;
  stagedZoneName: string;
  distanceKm: number;
  compatibilityScore: number; // 0 to 100
  matchReasons: string[];
}

export const SDG_METADATA = {
  domainCode: "Domain C",
  sdgNumber: 17,
  sdgTitle: "Partnerships for the Goals",
  unTargetNumber: "17.17",
  unTargetDescription:
    "Encourage and promote effective public, public-private and civil society partnerships, building on the experience and resourcing strategies of partnerships.",
} as const;

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Platform Admin",
  ORGANIZATION: "Partner Organization",
  FIELD_COORDINATOR: "Field Coordinator",
  OBSERVER: "Donor / Public Observer",
};

export const CATEGORY_LABELS: Record<ResourceCategory, string> = {
  FOOD_WATER: "Food & Safe Water",
  MEDICAL: "Medical & ORS Kits",
  SHELTER_WINTER: "Shelter & Winter Aid",
  BOAT_RESCUE: "Rescue Boats & Transport",
  EDUCATION_TECH: "Education & Solar Tech",
  VOLUNTEER_TEAM: "Trained Volunteer Team",
  OPEN_DATA: "Open Field Dataset",
};

export const CRISIS_LABELS: Record<CrisisType, string> = {
  FLOOD_RELIEF: "Flood Relief",
  WINTER_AID: "Winter Cold Wave",
  MEDICAL_CAMP: "Medical & Health Camp",
  SHELTER_WASH: "Shelter & WASH",
  EDUCATION_RECOVERY: "Education Recovery",
};

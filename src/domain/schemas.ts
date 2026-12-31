import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email address is required").max(160),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
});

export const languagePreferenceSchema = z.object({
  language: z.enum(["en", "bn"]),
});

export const resourceCategoryEnum = z.enum([
  "FOOD_WATER",
  "MEDICAL",
  "SHELTER_WINTER",
  "BOAT_RESCUE",
  "EDUCATION_TECH",
  "VOLUNTEER_TEAM",
  "OPEN_DATA",
]);

export const missionCategoryEnum = z.enum([
  "FOOD_WATER",
  "MEDICAL",
  "SHELTER_WINTER",
  "BOAT_RESCUE",
  "EDUCATION_TECH",
]);

export const createMissionSchema = z.object({
  title: z.string().trim().min(5, "Mission title must be at least 5 characters").max(140),
  zoneId: z.string().trim().min(2, "Target zone is required").max(64),
  category: missionCategoryEnum,
  plannedUnits: z.coerce.number().int().min(10, "Minimum 10 aid units").max(50000),
  volunteersAssigned: z.coerce.number().int().min(1, "At least 1 volunteer").max(5000),
  startDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format"),
  endDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format"),
  overrideOverlap: z.boolean().optional().default(false),
});

export const conflictCheckSchema = z.object({
  zoneId: z.string().trim().min(2).max(64),
  plannedUnits: z.coerce.number().int().min(1).max(50000),
});

export const createResourceSchema = z.object({
  title: z.string().trim().min(4, "Resource title must be at least 4 characters").max(140),
  zoneId: z.string().trim().min(2, "Staged zone is required").max(64),
  category: resourceCategoryEnum,
  quantityTotal: z.coerce.number().int().min(1, "Quantity must be at least 1").max(100000),
  unit: z.string().trim().min(2, "Unit label required").max(32),
  description: z.string().trim().min(10, "Please describe the resource").max(600),
});

export const createPartnershipSchema = z.object({
  resourceId: z.string().trim().min(2).max(64),
  targetZoneId: z.string().trim().min(2).max(64),
  missionId: z.string().trim().max(64).optional().nullable(),
  requestedQuantity: z.coerce.number().int().min(1).max(100000),
  purpose: z.string().trim().min(10, "Provide joint partnership purpose (min 10 chars)").max(500),
});

export const updatePartnershipDecisionSchema = z.object({
  status: z.enum(["APPROVED", "DECLINED", "COMPLETED"]),
  decisionNote: z.string().trim().max(400).optional().default(""),
});

export const createFieldReportSchema = z.object({
  zoneId: z.string().trim().min(2).max(64),
  missionId: z.string().trim().max(64).optional().nullable(),
  reportType: z.enum(["NEED_ASSESSMENT", "DELIVERY_CHECKIN"]),
  urgentCategory: resourceCategoryEnum,
  reportedGapUnits: z.coerce.number().int().min(0).max(50000).default(0),
  verifiedDeliveredUnits: z.coerce.number().int().min(0).max(50000).default(0),
  summary: z.string().trim().min(10, "Field observation summary must be at least 10 chars").max(600),
});

export const verifyOrganizationSchema = z.object({
  verified: z.boolean(),
});

export const redirectMissionSchema = z.object({
  targetZoneId: z.string().trim().min(2).max(64),
  reason: z.string().trim().min(5).max(300).optional(),
});

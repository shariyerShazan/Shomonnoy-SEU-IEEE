import {
  pgTable,
  text,
  integer,
  boolean,
  doublePrecision,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

export const organizations = pgTable(
  "organizations",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    type: text("type").notNull(), // NGO | UNIVERSITY_CLUB | CORPORATE_CSR | COMMUNITY_GROUP | GOV_LIAISON
    focusAreas: text("focus_areas").notNull(),
    district: text("district").notNull(),
    verified: boolean("verified").notNull().default(false),
    verifiedAt: timestamp("verified_at"),
    memberCount: integer("member_count").notNull().default(10),
    contactEmail: text("contact_email").notNull(),
    description: text("description").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("idx_org_verified").on(table.verified)]
);

export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull().unique(),
    name: text("name").notNull(),
    passwordHash: text("password_hash").notNull(),
    role: text("role").notNull(), // ADMIN | ORGANIZATION | FIELD_COORDINATOR | OBSERVER
    preferredLanguage: text("preferred_language").notNull().default("en"),
    organizationId: text("organization_id").references(() => organizations.id, {
      onDelete: "set null",
    }),
    phoneSynthetic: text("phone_synthetic").notNull().default("+880-1700-000000"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("idx_users_role").on(table.role)]
);

export const zones = pgTable(
  "zones",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    district: text("district").notNull(),
    division: text("division").notNull(),
    lat: doublePrecision("lat").notNull(),
    lng: doublePrecision("lng").notNull(),
    svgX: doublePrecision("svg_x").notNull(),
    svgY: doublePrecision("svg_y").notNull(),
    crisisType: text("crisis_type").notNull(),
    estimatedAffectedHouseholds: integer("estimated_affected_households").notNull(),
    baselineNeedUnits: integer("baseline_need_units").notNull(),
    accessibilityLevel: text("accessibility_level").notNull(), // EASY | MODERATE | REMOTE_CHAR
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [index("idx_zones_crisis").on(table.crisisType)]
);

export const missions = pgTable(
  "missions",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    zoneId: text("zone_id")
      .notNull()
      .references(() => zones.id, { onDelete: "cascade" }),
    category: text("category").notNull(),
    plannedUnits: integer("planned_units").notNull(),
    deliveredUnits: integer("delivered_units").notNull().default(0),
    volunteersAssigned: integer("volunteers_assigned").notNull().default(5),
    status: text("status").notNull().default("ACTIVE"), // PLANNED | ACTIVE | COMPLETED | REDIRECTED
    overlapFlag: text("overlap_flag").notNull().default("NONE"), // NONE | MODERATE | HIGH
    overlapNotes: text("overlap_notes"),
    startDate: text("start_date").notNull(),
    endDate: text("end_date").notNull(),
    createdById: text("created_by_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("idx_missions_zone").on(table.zoneId),
    index("idx_missions_org").on(table.organizationId),
    index("idx_missions_status").on(table.status),
  ]
);

export const resources = pgTable(
  "resources",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    ownerOrgId: text("owner_org_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    zoneId: text("zone_id")
      .notNull()
      .references(() => zones.id, { onDelete: "cascade" }),
    category: text("category").notNull(),
    quantityTotal: integer("quantity_total").notNull(),
    quantityAvailable: integer("quantity_available").notNull(),
    unit: text("unit").notNull(),
    status: text("status").notNull().default("AVAILABLE"), // AVAILABLE | PARTIALLY_SHARED | ALLOCATED
    description: text("description").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("idx_resources_org").on(table.ownerOrgId),
    index("idx_resources_category").on(table.category),
  ]
);

export const partnerships = pgTable(
  "partnerships",
  {
    id: text("id").primaryKey(),
    resourceId: text("resource_id")
      .notNull()
      .references(() => resources.id, { onDelete: "cascade" }),
    providerOrgId: text("provider_org_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    requesterOrgId: text("requester_org_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    targetZoneId: text("target_zone_id")
      .notNull()
      .references(() => zones.id, { onDelete: "cascade" }),
    missionId: text("mission_id").references(() => missions.id, {
      onDelete: "set null",
    }),
    requestedQuantity: integer("requested_quantity").notNull(),
    purpose: text("purpose").notNull(),
    status: text("status").notNull().default("PENDING"), // PENDING | APPROVED | DECLINED | COMPLETED
    decisionNote: text("decision_note"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("idx_partnerships_provider").on(table.providerOrgId),
    index("idx_partnerships_requester").on(table.requesterOrgId),
    index("idx_partnerships_status").on(table.status),
  ]
);

export const fieldReports = pgTable(
  "field_reports",
  {
    id: text("id").primaryKey(),
    reporterId: text("reporter_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    zoneId: text("zone_id")
      .notNull()
      .references(() => zones.id, { onDelete: "cascade" }),
    missionId: text("mission_id").references(() => missions.id, {
      onDelete: "set null",
    }),
    reportType: text("report_type").notNull(), // NEED_ASSESSMENT | DELIVERY_CHECKIN
    urgentCategory: text("urgent_category").notNull(),
    reportedGapUnits: integer("reported_gap_units").notNull().default(0),
    verifiedDeliveredUnits: integer("verified_delivered_units").notNull().default(0),
    summary: text("summary").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("idx_field_reports_zone").on(table.zoneId)]
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: text("id").primaryKey(),
    actorId: text("actor_id").references(() => users.id, { onDelete: "set null" }),
    actorEmail: text("actor_email").notNull(),
    actorRole: text("actor_role").notNull(),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id").notNull(),
    details: text("details").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("idx_audit_created").on(table.createdAt)]
);

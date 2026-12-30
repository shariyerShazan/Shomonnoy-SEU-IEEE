import { config } from "dotenv";
config({ path: ".env.local" });

import { hashPassword } from "../auth/session";
import { getDb, getPool, schema } from "./index";

export async function seedDatabase() {
  const db = getDb();

  console.log("Seeding Shomonnoy PostgreSQL database with synthetic Bangladesh SDG 17 data...");

  // 1. Organizations (6 synthetic organizations, 1 pending verification for Admin demo)
  const orgRows = [
    {
      id: "org-haor",
      name: "Haor Relief Network (Demo NGO)",
      type: "NGO",
      focusAreas: "FOOD_WATER,BOAT_RESCUE,MEDICAL",
      district: "Sunamganj",
      verified: true,
      verifiedAt: new Date("2026-12-20T10:00:00Z"),
      memberCount: 145,
      contactEmail: "ngo.north@shomonnoy.org",
      description:
        "Synthetic regional NGO coordinating haor flood response, shallow-draft rescue boats, and water purification units across Sylhet division.",
    },
    {
      id: "org-seu",
      name: "SEU Civic Volunteers (Demo Club)",
      type: "UNIVERSITY_CLUB",
      focusAreas: "SHELTER_WINTER,VOLUNTEER_TEAM,EDUCATION_TECH",
      district: "Dhaka",
      verified: true,
      verifiedAt: new Date("2026-12-21T09:30:00Z"),
      memberCount: 210,
      contactEmail: "club.seu@shomonnoy.org",
      description:
        "Synthetic university student volunteer chapter organizing winter blanket drives, digital literacy kits, and emergency rapid-response teams.",
    },
    {
      id: "org-csr",
      name: "Delta Textile CSR Alliance (Demo CSR)",
      type: "CORPORATE_CSR",
      focusAreas: "SHELTER_WINTER,FOOD_WATER,MEDICAL",
      district: "Gazipur",
      verified: true,
      verifiedAt: new Date("2026-12-22T11:15:00Z"),
      memberCount: 80,
      contactEmail: "donor@shomonnoy.org",
      description:
        "Synthetic corporate CSR coalition contributing bulk blankets, dry ration logistics, and transparent co-funding for verified field NGOs.",
    },
    {
      id: "org-coastal",
      name: "Sundarban Coastal Care (Demo NGO)",
      type: "NGO",
      focusAreas: "FOOD_WATER,MEDICAL,SHELTER_WINTER",
      district: "Satkhira",
      verified: true,
      verifiedAt: new Date("2026-12-23T08:00:00Z"),
      memberCount: 95,
      contactEmail: "coastal.demo@shomonnoy.org",
      description:
        "Synthetic coastal resilience organization operating salinity-safe drinking water plants and cyclone shelter kits in southwestern Bangladesh.",
    },
    {
      id: "org-char",
      name: "Brahmaputra Char Initiative (Demo Group)",
      type: "COMMUNITY_GROUP",
      focusAreas: "SHELTER_WINTER,EDUCATION_TECH,OPEN_DATA",
      district: "Kurigram",
      verified: true,
      verifiedAt: new Date("2026-12-24T12:00:00Z"),
      memberCount: 62,
      contactEmail: "char.demo@shomonnoy.org",
      description:
        "Synthetic grassroots char community coalition publishing open needs surveys and coordinating last-mile river-island delivery.",
    },
    {
      id: "org-pending",
      name: "Feni Youth Aid Collective (Demo Pending)",
      type: "COMMUNITY_GROUP",
      focusAreas: "FOOD_WATER,VOLUNTEER_TEAM",
      district: "Feni",
      verified: false,
      verifiedAt: null,
      memberCount: 44,
      contactEmail: "feni.pending@shomonnoy.org",
      description:
        "Synthetic youth volunteer collective awaiting Admin verification to unlock full joint-mission partner status.",
    },
  ];

  for (const org of orgRows) {
    await db
      .insert(schema.organizations)
      .values(org)
      .onConflictDoNothing({ target: schema.organizations.id });
  }

  // 2. Demo Users across all 4 RBAC Roles (pre-hashed passwords)
  const [adminHash, orgHash, clubHash, fieldHash, donorHash] = await Promise.all([
    hashPassword("Admin@2026!"),
    hashPassword("Org@2026!"),
    hashPassword("Club@2026!"),
    hashPassword("Field@2026!"),
    hashPassword("Donor@2026!"),
  ]);

  const userRows = [
    {
      id: "user-admin",
      email: "admin@shomonnoy.org",
      name: "Dr. Nusrat Jahan (Demo Admin)",
      passwordHash: adminHash,
      role: "ADMIN",
      organizationId: null,
      phoneSynthetic: "+880-1700-000101",
    },
    {
      id: "user-org-haor",
      email: "ngo.north@shomonnoy.org",
      name: "Rafiqul Islam (Demo Coordinator)",
      passwordHash: orgHash,
      role: "ORGANIZATION",
      organizationId: "org-haor",
      phoneSynthetic: "+880-1700-000102",
    },
    {
      id: "user-org-seu",
      email: "club.seu@shomonnoy.org",
      name: "Tanvir Ahmed (Demo Lead)",
      passwordHash: clubHash,
      role: "ORGANIZATION",
      organizationId: "org-seu",
      phoneSynthetic: "+880-1700-000103",
    },
    {
      id: "user-field",
      email: "field@shomonnoy.org",
      name: "Sadia Afrin (Demo Field Coord)",
      passwordHash: fieldHash,
      role: "FIELD_COORDINATOR",
      organizationId: "org-char",
      phoneSynthetic: "+880-1700-000104",
    },
    {
      id: "user-observer",
      email: "donor@shomonnoy.org",
      name: "Mahmudul Hasan (Demo CSR Observer)",
      passwordHash: donorHash,
      role: "OBSERVER",
      organizationId: "org-csr",
      phoneSynthetic: "+880-1700-000105",
    },
  ];

  for (const user of userRows) {
    await db
      .insert(schema.users)
      .values(user)
      .onConflictDoNothing({ target: schema.users.id });
  }

  // 3. 12 Bangladesh Geographic Zones (synthetic needs + real approximate lat/lng & SVG coords)
  const zoneRows = [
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
      estimatedAffectedHouseholds: 1100,
      baselineNeedUnits: 900,
      accessibilityLevel: "EASY",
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
      estimatedAffectedHouseholds: 1450,
      baselineNeedUnits: 1200,
      accessibilityLevel: "REMOTE_CHAR",
    },
    {
      id: "zone-sylhet-sadar",
      name: "Sylhet Sadar",
      district: "Sylhet",
      division: "Sylhet",
      lat: 24.9,
      lng: 91.87,
      svgX: 382,
      svgY: 206,
      crisisType: "FLOOD_RELIEF",
      estimatedAffectedHouseholds: 950,
      baselineNeedUnits: 800,
      accessibilityLevel: "EASY",
    },
    {
      id: "zone-kanaighat",
      name: "Kanaighat Border",
      district: "Sylhet",
      division: "Sylhet",
      lat: 25.01,
      lng: 92.26,
      svgX: 416,
      svgY: 193,
      crisisType: "FLOOD_RELIEF",
      estimatedAffectedHouseholds: 1050,
      baselineNeedUnits: 950,
      accessibilityLevel: "REMOTE_CHAR",
    },
    {
      id: "zone-kurigram-chilmari",
      name: "Chilmari Char",
      district: "Kurigram",
      division: "Rangpur",
      lat: 25.56,
      lng: 89.67,
      svgX: 190,
      svgY: 138,
      crisisType: "WINTER_AID",
      estimatedAffectedHouseholds: 1600,
      baselineNeedUnits: 1300,
      accessibilityLevel: "REMOTE_CHAR",
    },
    {
      id: "zone-gaibandha-fulchhari",
      name: "Fulchhari Char",
      district: "Gaibandha",
      division: "Rangpur",
      lat: 25.19,
      lng: 89.61,
      svgX: 185,
      svgY: 178,
      crisisType: "WINTER_AID",
      estimatedAffectedHouseholds: 1200,
      baselineNeedUnits: 1000,
      accessibilityLevel: "REMOTE_CHAR",
    },
    {
      id: "zone-sirajganj-kazipur",
      name: "Kazipur Riverbank",
      district: "Sirajganj",
      division: "Rajshahi",
      lat: 24.64,
      lng: 89.65,
      svgX: 189,
      svgY: 229,
      crisisType: "SHELTER_WASH",
      estimatedAffectedHouseholds: 850,
      baselineNeedUnits: 750,
      accessibilityLevel: "MODERATE",
    },
    {
      id: "zone-dhaka-korail",
      name: "Korail Urban Cluster",
      district: "Dhaka",
      division: "Dhaka",
      lat: 23.78,
      lng: 90.41,
      svgX: 256,
      svgY: 308,
      crisisType: "EDUCATION_RECOVERY",
      estimatedAffectedHouseholds: 700,
      baselineNeedUnits: 600,
      accessibilityLevel: "EASY",
    },
    {
      id: "zone-feni-fulgazi",
      name: "Fulgazi Upazila",
      district: "Feni",
      division: "Chattogram",
      lat: 23.14,
      lng: 91.43,
      svgX: 344,
      svgY: 368,
      crisisType: "FLOOD_RELIEF",
      estimatedAffectedHouseholds: 1100,
      baselineNeedUnits: 950,
      accessibilityLevel: "MODERATE",
    },
    {
      id: "zone-noakhali-hatiya",
      name: "Hatiya Island",
      district: "Noakhali",
      division: "Chattogram",
      lat: 22.37,
      lng: 91.12,
      svgX: 317,
      svgY: 438,
      crisisType: "SHELTER_WASH",
      estimatedAffectedHouseholds: 1350,
      baselineNeedUnits: 1100,
      accessibilityLevel: "REMOTE_CHAR",
    },
    {
      id: "zone-satkhira-shyamnagar",
      name: "Shyamnagar Coastal",
      district: "Satkhira",
      division: "Khulna",
      lat: 22.33,
      lng: 89.1,
      svgX: 141,
      svgY: 444,
      crisisType: "MEDICAL_CAMP",
      estimatedAffectedHouseholds: 1250,
      baselineNeedUnits: 1000,
      accessibilityLevel: "MODERATE",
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
      estimatedAffectedHouseholds: 900,
      baselineNeedUnits: 800,
      accessibilityLevel: "REMOTE_CHAR",
    },
  ];

  for (const zone of zoneRows) {
    await db
      .insert(schema.zones)
      .values(zone)
      .onConflictDoNothing({ target: schema.zones.id });
  }

  // 4. Missions (intentionally demonstrates overserved clusters vs critical remote gaps)
  const missionRows = [
    // Sunamganj Sadar: 420 + 380 + 380 = 1180 / 900 = 131% (OVERSERVED — HIGH DUPLICATION!)
    {
      id: "mission-1",
      title: "Sunamganj Town Emergency Dry Ration Drop",
      organizationId: "org-haor",
      zoneId: "zone-sunamganj-sadar",
      category: "FOOD_WATER",
      plannedUnits: 420,
      deliveredUnits: 360,
      volunteersAssigned: 22,
      status: "ACTIVE",
      overlapFlag: "NONE",
      overlapNotes: null,
      startDate: "2026-12-27",
      endDate: "2027-01-03",
      createdById: "user-org-haor",
    },
    {
      id: "mission-2",
      title: "CSR Highway Food & Water Distribution",
      organizationId: "org-csr",
      zoneId: "zone-sunamganj-sadar",
      category: "FOOD_WATER",
      plannedUnits: 380,
      deliveredUnits: 300,
      volunteersAssigned: 18,
      status: "ACTIVE",
      overlapFlag: "MODERATE",
      overlapNotes: "Second org entering Sunamganj Sadar.",
      startDate: "2026-12-28",
      endDate: "2027-01-04",
      createdById: "user-observer",
    },
    {
      id: "mission-3",
      title: "Student Express Relief Drive — Sunamganj Sadar",
      organizationId: "org-seu",
      zoneId: "zone-sunamganj-sadar",
      category: "SHELTER_WINTER",
      plannedUnits: 380,
      deliveredUnits: 210,
      volunteersAssigned: 28,
      status: "ACTIVE",
      overlapFlag: "HIGH",
      overlapNotes: "Flagged duplicate cluster (131% coverage); Tahirpur 22 km away is at 22%.",
      startDate: "2026-12-29",
      endDate: "2027-01-05",
      createdById: "user-org-seu",
    },
    // Tahirpur Haor: 280 / (1200 + 180 field gap) = 20% (CRITICAL GAP!)
    {
      id: "mission-4",
      title: "Tahirpur Outer Haor Boat Aid Run",
      organizationId: "org-haor",
      zoneId: "zone-tahirpur",
      category: "BOAT_RESCUE",
      plannedUnits: 280,
      deliveredUnits: 190,
      volunteersAssigned: 16,
      status: "ACTIVE",
      overlapFlag: "NONE",
      overlapNotes: null,
      startDate: "2026-12-28",
      endDate: "2027-01-06",
      createdById: "user-org-haor",
    },
    // Sylhet Sadar: 520 + 480 = 1000 / 800 = 125% (OVERSERVED!)
    {
      id: "mission-5",
      title: "Sylhet City Flood Relief Pack Distribution",
      organizationId: "org-csr",
      zoneId: "zone-sylhet-sadar",
      category: "FOOD_WATER",
      plannedUnits: 520,
      deliveredUnits: 440,
      volunteersAssigned: 20,
      status: "ACTIVE",
      overlapFlag: "NONE",
      overlapNotes: null,
      startDate: "2026-12-26",
      endDate: "2027-01-02",
      createdById: "user-observer",
    },
    {
      id: "mission-6",
      title: "Sylhet Sadar Community Hygiene & Food Camp",
      organizationId: "org-seu",
      zoneId: "zone-sylhet-sadar",
      category: "MEDICAL",
      plannedUnits: 480,
      deliveredUnits: 320,
      volunteersAssigned: 24,
      status: "ACTIVE",
      overlapFlag: "HIGH",
      overlapNotes: "Sylhet Sadar exceeds 125% coverage; Kanaighat needs immediate support.",
      startDate: "2026-12-28",
      endDate: "2027-01-04",
      createdById: "user-org-seu",
    },
    // Kanaighat: 260 / 950 = 27% (CRITICAL GAP)
    {
      id: "mission-7",
      title: "Kanaighat Border Medical & ORS Outreach",
      organizationId: "org-haor",
      zoneId: "zone-kanaighat",
      category: "MEDICAL",
      plannedUnits: 260,
      deliveredUnits: 140,
      volunteersAssigned: 12,
      status: "ACTIVE",
      overlapFlag: "NONE",
      overlapNotes: null,
      startDate: "2026-12-29",
      endDate: "2027-01-06",
      createdById: "user-org-haor",
    },
    // Chilmari Char: 240 / (1300 + 200) = 16% (CRITICAL GAP)
    {
      id: "mission-8",
      title: "Chilmari Char Winter Blanket Rapid Drop",
      organizationId: "org-char",
      zoneId: "zone-kurigram-chilmari",
      category: "SHELTER_WINTER",
      plannedUnits: 240,
      deliveredUnits: 175,
      volunteersAssigned: 14,
      status: "ACTIVE",
      overlapFlag: "NONE",
      overlapNotes: null,
      startDate: "2026-12-27",
      endDate: "2027-01-05",
      createdById: "user-field",
    },
    // Fulchhari: 420 / 1000 = 42% (UNDERSERVED)
    {
      id: "mission-9",
      title: "Fulchhari Cold Wave Warmth Kits",
      organizationId: "org-char",
      zoneId: "zone-gaibandha-fulchhari",
      category: "SHELTER_WINTER",
      plannedUnits: 420,
      deliveredUnits: 290,
      volunteersAssigned: 18,
      status: "ACTIVE",
      overlapFlag: "NONE",
      overlapNotes: null,
      startDate: "2026-12-28",
      endDate: "2027-01-05",
      createdById: "user-field",
    },
    // Kazipur: 630 / 750 = 84% (BALANCED)
    {
      id: "mission-10",
      title: "Kazipur Riverbank Shelter & Solar Lanterns",
      organizationId: "org-csr",
      zoneId: "zone-sirajganj-kazipur",
      category: "SHELTER_WINTER",
      plannedUnits: 630,
      deliveredUnits: 510,
      volunteersAssigned: 25,
      status: "ACTIVE",
      overlapFlag: "NONE",
      overlapNotes: null,
      startDate: "2026-12-25",
      endDate: "2027-01-03",
      createdById: "user-observer",
    },
    // Korail Dhaka: 550 / 600 = 92% (BALANCED)
    {
      id: "mission-11",
      title: "Korail Youth Digital & Winter Care Joint Drive",
      organizationId: "org-seu",
      zoneId: "zone-dhaka-korail",
      category: "EDUCATION_TECH",
      plannedUnits: 550,
      deliveredUnits: 480,
      volunteersAssigned: 35,
      status: "ACTIVE",
      overlapFlag: "NONE",
      overlapNotes: null,
      startDate: "2026-12-24",
      endDate: "2027-01-02",
      createdById: "user-org-seu",
    },
    // Fulgazi: 460 / 950 = 48% (UNDERSERVED)
    {
      id: "mission-12",
      title: "Fulgazi Post-Flood Safe Water & Hygiene Kits",
      organizationId: "org-coastal",
      zoneId: "zone-feni-fulgazi",
      category: "FOOD_WATER",
      plannedUnits: 460,
      deliveredUnits: 310,
      volunteersAssigned: 19,
      status: "ACTIVE",
      overlapFlag: "NONE",
      overlapNotes: null,
      startDate: "2026-12-27",
      endDate: "2027-01-04",
      createdById: "user-admin",
    },
    // Hatiya: 270 / 1100 = 25% (CRITICAL GAP)
    {
      id: "mission-13",
      title: "Hatiya Island Solar Water Purifier Setup",
      organizationId: "org-coastal",
      zoneId: "zone-noakhali-hatiya",
      category: "FOOD_WATER",
      plannedUnits: 270,
      deliveredUnits: 160,
      volunteersAssigned: 12,
      status: "ACTIVE",
      overlapFlag: "NONE",
      overlapNotes: null,
      startDate: "2026-12-28",
      endDate: "2027-01-06",
      createdById: "user-admin",
    },
    // Shyamnagar: 460 / 1000 = 46% (UNDERSERVED)
    {
      id: "mission-14",
      title: "Shyamnagar Salinity-Free Water & Medical Camp",
      organizationId: "org-coastal",
      zoneId: "zone-satkhira-shyamnagar",
      category: "MEDICAL",
      plannedUnits: 460,
      deliveredUnits: 390,
      volunteersAssigned: 21,
      status: "ACTIVE",
      overlapFlag: "NONE",
      overlapNotes: null,
      startDate: "2026-12-26",
      endDate: "2027-01-04",
      createdById: "user-admin",
    },
    // Thanchi: 150 / 800 = 19% (CRITICAL GAP)
    {
      id: "mission-15",
      title: "Thanchi Mobile Health & Cold-Aid Backpack Team",
      organizationId: "org-seu",
      zoneId: "zone-bandarban-thanchi",
      category: "MEDICAL",
      plannedUnits: 150,
      deliveredUnits: 90,
      volunteersAssigned: 10,
      status: "ACTIVE",
      overlapFlag: "NONE",
      overlapNotes: null,
      startDate: "2026-12-29",
      endDate: "2027-01-07",
      createdById: "user-org-seu",
    },
  ];

  for (const mission of missionRows) {
    await db
      .insert(schema.missions)
      .values(mission)
      .onConflictDoNothing({ target: schema.missions.id });
  }

  // 5. Cross-Organization Shareable / Surplus Resource Pool
  const resourceRows = [
    {
      id: "res-1",
      title: "Shallow-Draft Engine Rescue Boats (with Fuel & Crew)",
      ownerOrgId: "org-haor",
      zoneId: "zone-sunamganj-sadar",
      category: "BOAT_RESCUE",
      quantityTotal: 8,
      quantityAvailable: 5,
      unit: "boats",
      status: "PARTIALLY_SHARED",
      description:
        "Ready for partner organizations needing last-mile access to submerged Tahirpur or Kanaighat villages.",
    },
    {
      id: "res-2",
      title: "Thermal Winter Blankets — Bulk CSR Surplus",
      ownerOrgId: "org-csr",
      zoneId: "zone-dhaka-korail",
      category: "SHELTER_WINTER",
      quantityTotal: 1500,
      quantityAvailable: 1100,
      unit: "blankets",
      status: "PARTIALLY_SHARED",
      description:
        "Export-grade thermal blankets warehoused near Dhaka/Gazipur; free allocation for verified NGOs and student clubs serving northern chars.",
    },
    {
      id: "res-3",
      title: "SEU Trained Rapid-Response Volunteer Squad",
      ownerOrgId: "org-seu",
      zoneId: "zone-dhaka-korail",
      category: "VOLUNTEER_TEAM",
      quantityTotal: 60,
      quantityAvailable: 45,
      unit: "volunteers",
      status: "AVAILABLE",
      description:
        "First-aid & logistics trained university student volunteers available to partner with regional NGOs on 3-day field deployments.",
    },
    {
      id: "res-4",
      title: "Portable Water Purification Tablets & ORS Medical Kits",
      ownerOrgId: "org-coastal",
      zoneId: "zone-feni-fulgazi",
      category: "MEDICAL",
      quantityTotal: 900,
      quantityAvailable: 750,
      unit: "kits",
      status: "AVAILABLE",
      description:
        "WHO-standard water purification tablets + oral rehydration packs staged in Feni for southeast flood & island relief partners.",
    },
    {
      id: "res-5",
      title: "Solar Lanterns & Off-Grid Phone Charging Packs",
      ownerOrgId: "org-seu",
      zoneId: "zone-sylhet-sadar",
      category: "EDUCATION_TECH",
      quantityTotal: 320,
      quantityAvailable: 260,
      unit: "units",
      status: "AVAILABLE",
      description:
        "Rechargeable solar study lamps & emergency communication power packs ready for haor and hill-tract relief partners.",
    },
    {
      id: "res-6",
      title: "Verified Northern Char Household Vulnerability Dataset (Open CSV)",
      ownerOrgId: "org-char",
      zoneId: "zone-kurigram-chilmari",
      category: "OPEN_DATA",
      quantityTotal: 100,
      quantityAvailable: 100,
      unit: "licenses",
      status: "AVAILABLE",
      description:
        "De-identified ward-level household vulnerability and boat-landing GPS index for Chilmari & Fulchhari chars (synthetic demo dataset).",
    },
    {
      id: "res-7",
      title: "High-Energy Dry Ration Family Packs (7-Day Supply)",
      ownerOrgId: "org-haor",
      zoneId: "zone-sylhet-sadar",
      category: "FOOD_WATER",
      quantityTotal: 600,
      quantityAvailable: 450,
      unit: "packs",
      status: "AVAILABLE",
      description:
        "Pre-packed flattened rice, lentils, oral saline, and sealed water jerrycans available for joint distribution in Kanaighat & Tahirpur.",
    },
  ];

  for (const res of resourceRows) {
    await db
      .insert(schema.resources)
      .values(res)
      .onConflictDoNothing({ target: schema.resources.id });
  }

  // 6. Joint Partnerships (mix of APPROVED & PENDING so judges can test approval live!)
  const partnershipRows = [
    {
      id: "part-1",
      resourceId: "res-1",
      providerOrgId: "org-haor",
      requesterOrgId: "org-seu",
      targetZoneId: "zone-tahirpur",
      missionId: "mission-4",
      requestedQuantity: 3,
      purpose:
        "Joint deployment combining SEU volunteers with Haor Relief engine boats to reach 250 isolated Tahirpur households.",
      status: "APPROVED",
      decisionNote: "Approved! Boats staged at Tahirpur Ghat from 07:00 AM.",
    },
    {
      id: "part-2",
      resourceId: "res-2",
      providerOrgId: "org-csr",
      requesterOrgId: "org-char",
      targetZoneId: "zone-kurigram-chilmari",
      missionId: "mission-8",
      requestedQuantity: 400,
      purpose:
        "Redirecting Delta CSR winter blanket surplus via Brahmaputra Char Initiative to cover severe Chilmari cold-wave gap.",
      status: "APPROVED",
      decisionNote: "Dispatched via partner cargo truck; verify on arrival.",
    },
    {
      id: "part-3",
      resourceId: "res-7",
      providerOrgId: "org-haor",
      requesterOrgId: "org-seu",
      targetZoneId: "zone-kanaighat",
      missionId: "mission-7",
      requestedQuantity: 150,
      purpose:
        "SEU Civic Volunteers requesting 150 dry ration packs from Haor Relief Network to redirect our Sylhet overlap team into Kanaighat.",
      status: "PENDING",
      decisionNote: null,
    },
    {
      id: "part-4",
      resourceId: "res-3",
      providerOrgId: "org-seu",
      requesterOrgId: "org-haor",
      targetZoneId: "zone-tahirpur",
      missionId: "mission-4",
      requestedQuantity: 15,
      purpose:
        "Haor Relief Network requesting 15 trained SEU volunteers to assist with door-to-door medical & ration verification in Tahirpur.",
      status: "PENDING",
      decisionNote: null,
    },
  ];

  for (const part of partnershipRows) {
    await db
      .insert(schema.partnerships)
      .values(part)
      .onConflictDoNothing({ target: schema.partnerships.id });
  }

  // 7. Ground-Truth Field Reports
  const fieldReportRows = [
    {
      id: "rep-1",
      reporterId: "user-field",
      zoneId: "zone-tahirpur",
      missionId: "mission-4",
      reportType: "NEED_ASSESSMENT",
      urgentCategory: "FOOD_WATER",
      reportedGapUnits: 180,
      verifiedDeliveredUnits: 0,
      summary:
        "Three outer haor wards remain inaccessible by road; 180 additional households still lack clean drinking water and dry rations.",
    },
    {
      id: "rep-2",
      reporterId: "user-field",
      zoneId: "zone-kurigram-chilmari",
      missionId: "mission-8",
      reportType: "NEED_ASSESSMENT",
      urgentCategory: "SHELTER_WINTER",
      reportedGapUnits: 200,
      verifiedDeliveredUnits: 0,
      summary:
        "Night temperatures dropped sharply across Chilmari river islands; 200 elderly and child households urgently require thermal blankets.",
    },
    {
      id: "rep-3",
      reporterId: "user-field",
      zoneId: "zone-sunamganj-sadar",
      missionId: "mission-1",
      reportType: "DELIVERY_CHECKIN",
      urgentCategory: "FOOD_WATER",
      reportedGapUnits: 0,
      verifiedDeliveredUnits: 120,
      summary:
        "Verified distribution of 120 dry ration packs near main road wards; noted two other NGO trucks operating in the exact same market area.",
    },
  ];

  for (const report of fieldReportRows) {
    await db
      .insert(schema.fieldReports)
      .values(report)
      .onConflictDoNothing({ target: schema.fieldReports.id });
  }

  // 8. Initial Audit Logs
  const auditRows = [
    {
      id: "audit-1",
      actorId: "user-admin",
      actorEmail: "admin@shomonnoy.org",
      actorRole: "ADMIN",
      action: "SYSTEM_SEEDED",
      entityType: "PLATFORM",
      entityId: "shomonnoy-v1",
      details:
        "Initialized synthetic Bangladesh SDG 17.17 dataset with 12 zones, 6 organizations, 15 missions, and 7 shareable resource pools.",
    },
    {
      id: "audit-2",
      actorId: "user-org-haor",
      actorEmail: "ngo.north@shomonnoy.org",
      actorRole: "ORGANIZATION",
      action: "PARTNERSHIP_APPROVED",
      entityType: "PARTNERSHIP",
      entityId: "part-1",
      details:
        "Approved sharing 3 shallow-draft rescue boats with SEU Civic Volunteers for joint Tahirpur Haor mission.",
    },
    {
      id: "audit-3",
      actorId: "user-field",
      actorEmail: "field@shomonnoy.org",
      actorRole: "FIELD_COORDINATOR",
      action: "FIELD_REPORT_SUBMITTED",
      entityType: "ZONE",
      entityId: "zone-tahirpur",
      details:
        "Flagged +180 urgent food & safe water household gap in outer Tahirpur Haor wards.",
    },
  ];

  for (const log of auditRows) {
    await db
      .insert(schema.auditLogs)
      .values(log)
      .onConflictDoNothing({ target: schema.auditLogs.id });
  }

  console.log("Seed completed successfully.");
}

// Allow running directly via `npm run db:seed`
const isDirectRun =
  typeof process !== "undefined" &&
  process.argv[1] &&
  process.argv[1].endsWith("seed.ts");

if (isDirectRun) {
  seedDatabase()
    .then(async () => {
      await getPool().end();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error("Seed failed:", err);
      await getPool().end();
      process.exit(1);
    });
}

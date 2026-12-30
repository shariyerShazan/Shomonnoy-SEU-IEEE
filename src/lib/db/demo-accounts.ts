import type { UserRole } from "@/domain/types";

export interface DemoAccountInfo {
  email: string;
  password: string;
  name: string;
  role: UserRole;
  organizationName: string | null;
  testScope: string;
}

/**
 * Intentionally public pre-created demo credentials required by SEU CS Spark 2026
 * judges to test all RBAC roles immediately without registration or approval.
 * All names, emails, and phone numbers are 100% synthetic dummy data.
 */
export const DEMO_ACCOUNTS: DemoAccountInfo[] = [
  {
    email: "admin@shomonnoy.org",
    password: "Admin@2026!",
    name: "Dr. Nusrat Jahan (Demo Admin)",
    role: "ADMIN",
    organizationName: "Shomonnoy Governance Board",
    testScope:
      "Verify pending organizations, review overlap alerts, inspect immutable audit logs, manage system governance.",
  },
  {
    email: "ngo.north@shomonnoy.org",
    password: "Org@2026!",
    name: "Rafiqul Islam (Demo Coordinator)",
    role: "ORGANIZATION",
    organizationName: "Haor Relief Network (Demo NGO)",
    testScope:
      "Launch missions with live duplicate-effort detection, share surplus assets, approve incoming partnership requests.",
  },
  {
    email: "club.seu@shomonnoy.org",
    password: "Club@2026!",
    name: "Tanvir Ahmed (Demo Lead)",
    role: "ORGANIZATION",
    organizationName: "SEU Civic Volunteers (Demo Club)",
    testScope:
      "Second partner org to test cross-organization resource requests, joint missions, and bidirectional partnership workflows.",
  },
  {
    email: "field@shomonnoy.org",
    password: "Field@2026!",
    name: "Sadia Afrin (Demo Field Coord)",
    role: "FIELD_COORDINATOR",
    organizationName: "Independent Field Verification Network",
    testScope:
      "Submit ground-truth need assessments (updates zone gap scores live) and mission delivery check-ins.",
  },
  {
    email: "donor@shomonnoy.org",
    password: "Donor@2026!",
    name: "Mahmudul Hasan (Demo CSR Observer)",
    role: "OBSERVER",
    organizationName: "Delta Textile CSR Alliance (Demo CSR)",
    testScope:
      "Read-only donor/CSR view: inspect gap analytics, verify multi-org partnerships, export open CSV/JSON impact ledger.",
  },
];

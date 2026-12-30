import { NextResponse } from "next/server";
import { SDG_METADATA } from "@/domain/types";
import { enforceRateLimit } from "@/lib/security/http";

export async function GET(request: Request) {
  const rl = await enforceRateLimit(request, "openapi", 120, 60);
  if (rl.blockedResponse) return rl.blockedResponse;
  const spec = {
    openapi: "3.0.3",
    info: {
      title: "Shomonnoy (সমন্বয়) — SDG 17 Coordination API",
      version: "1.0.0",
      description:
        "Multi-Organization Civic, Relief & Community Coordination Hub API for UN SDG 17 (Target 17.17).",
      "x-sdg": SDG_METADATA,
    },
    servers: [{ url: "/" }],
    paths: {
      "/api/health": {
        get: { summary: "Service and PostgreSQL health check", tags: ["System"] },
      },
      "/api/overview": {
        get: {
          summary: "Live coverage map summaries, KPIs, missions, resources, and partnerships",
          tags: ["Public"],
        },
      },
      "/api/auth/login": {
        post: {
          summary: "Authenticate with email & password (sets HttpOnly JWT cookie)",
          tags: ["Auth"],
        },
      },
      "/api/auth/logout": {
        post: { summary: "Clear authenticated session cookie", tags: ["Auth"] },
      },
      "/api/auth/me": {
        get: { summary: "Inspect current authenticated user and role", tags: ["Auth"] },
      },
      "/api/auth/preferences": {
        put: {
          summary: "Update current user's English or Bengali language preference",
          tags: ["Auth"],
          security: [{ cookieAuth: [] }],
        },
      },
      "/api/missions": {
        get: { summary: "List all active, planned, and redirected missions", tags: ["Missions"] },
        post: {
          summary: "Launch a new mission with automated duplicate-effort risk analysis",
          tags: ["Missions"],
          security: [{ cookieAuth: [] }],
        },
      },
      "/api/missions/conflict-check": {
        post: {
          summary: "Pre-flight duplication alert and nearby high-gap redirect suggestions",
          tags: ["Coordination Engine"],
        },
      },
      "/api/missions/{id}/redirect": {
        patch: {
          summary: "Redirect an overserved mission to a critical-gap zone (Owner Org or Admin)",
          tags: ["Missions"],
          security: [{ cookieAuth: [] }],
        },
      },
      "/api/resources": {
        get: { summary: "List cross-organization shareable surplus resources", tags: ["Resources"] },
        post: {
          summary: "Publish a surplus resource to the shared partner pool",
          tags: ["Resources"],
          security: [{ cookieAuth: [] }],
        },
      },
      "/api/resources/match": {
        get: {
          summary: "Geospatial Haversine & category compatibility matcher for a target zone",
          tags: ["Coordination Engine"],
        },
      },
      "/api/partnerships": {
        get: { summary: "List cross-organization partnership requests and approvals", tags: ["Partnerships"] },
        post: {
          summary: "Request shared resources from another organization for a joint mission",
          tags: ["Partnerships"],
          security: [{ cookieAuth: [] }],
        },
      },
      "/api/partnerships/{id}": {
        patch: {
          summary: "Approve, decline, or complete a partnership request (Provider Org or Admin)",
          tags: ["Partnerships"],
          security: [{ cookieAuth: [] }],
        },
      },
      "/api/field-reports": {
        get: { summary: "List ground-truth need assessments and delivery check-ins", tags: ["Field"] },
        post: {
          summary: "Submit ground-truth field need assessment or delivery verification (Field Coord or Admin)",
          tags: ["Field"],
          security: [{ cookieAuth: [] }],
        },
      },
      "/api/admin/organizations/{id}/verify": {
        patch: {
          summary: "Verify or unverify a partner organization (Admin only)",
          tags: ["Admin"],
          security: [{ cookieAuth: [] }],
        },
      },
      "/api/admin/audit-logs": {
        get: {
          summary: "Retrieve immutable governance audit trail (Admin only)",
          tags: ["Admin"],
          security: [{ cookieAuth: [] }],
        },
      },
      "/api/export": {
        get: {
          summary: "Download Open SDG 17 Impact Ledger as CSV (?format=csv) or JSON (?format=json)",
          tags: ["Open Data"],
        },
      },
    },
  };

  return NextResponse.json(spec, {
    headers: { ...rl.headers, "Cache-Control": "public, max-age=300" },
  });
}

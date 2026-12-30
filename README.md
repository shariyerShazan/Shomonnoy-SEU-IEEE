# Shomonnoy (সমন্বয়) — Multi-Organization Civic, Relief & Community Coordination Hub

> **SEU CS Spark 2026 Hackathon — Preliminary Round (Domain C: UN SDG 17 — Partnerships for the Goals · UN Target 17.17)**

Shomonnoy is a full-stack multi-organization coordination web application built to eliminate aid duplication in accessible urban hubs and redirect relief, volunteer teams, and surplus supplies to critically underserved remote zones (haors, river chars, coastal islands, and hill tracts) across Bangladesh.

---

## Domain & Problem Statement
* **Selected Domain:** Domain C — **UN SDG 17 (Partnerships for the Goals)**
* **UN Target:** **Target 17.17** — *Encourage and promote effective public, public-private and civil society partnerships, building on the experience and resourcing strategies of partnerships.*
* **Who Faces the Problem:** Regional NGOs, university volunteer clubs, corporate CSR teams, field coordinators, and affected households in remote Bangladesh zones.
* **Core Working Features:**
  1. **Interactive Bangladesh Coverage Gap & Overlap Map:** Live visual monitoring across 12 zones color-coded by coverage band (`Critical Gap`, `Underserved`, `Balanced`, `Overserved / Overlap`).
  2. **Pre-Flight Duplicate-Effort Detector & Smart Redirects:** Automatically calculates projected coverage before mission launch, warns against >110% overlap clusters, and recommends nearby high-gap zones ranked by Haversine distance and unmet need.
  3. **Cross-Organization Resource Sharing Pool & Partnership Workflow:** Publish surplus assets (boats, blankets, volunteers, medical kits, open datasets), run geospatial compatibility matching, submit joint partnership requests, and approve/decline with atomic inventory deduction and object-level RBAC protection.
  4. **Field Coordinator Ground-Truth Reporting:** Submit live Need Assessments (recalculating zone gap severity immediately) and Delivery Check-ins (updating verified delivered mission counts).
  5. **Admin Governance & Immutable Audit Trail:** Verify/revoke partner organizations and inspect every system mutation in an immutable audit log.
  6. **Open Impact Ledger (CSV/JSON Export):** Formula-injection-safe public CSV and JSON data exports + OpenAPI 3.0.3 JSON spec at `/api/openapi`.

---

## Pre-Created Judge Demo Credentials (All 4 RBAC Roles)

All accounts below are pre-seeded in PostgreSQL and work immediately with zero sign-up or email verification (also available as 1-click sign-in buttons at `/login` and `/workspace`):

| Role | Email | Password | Capabilities |
| :--- | :--- | :--- | :--- |
| **Platform Admin** | `admin@shomonnoy.org` | `Admin@2026!` | Verify pending organizations, inspect audit logs, full governance access |
| **Partner Org 1 (NGO)** | `ngo.north@shomonnoy.org` | `Org@2026!` | Launch missions with conflict detection, publish resources, approve incoming requests |
| **Partner Org 2 (Club)** | `club.seu@shomonnoy.org` | `Club@2026!` | Request shared resources from Org 1, approve incoming requests, redirect flagged missions |
| **Field Coordinator** | `field@shomonnoy.org` | `Field@2026!` | Submit ground-truth need gap reports & verified delivery check-ins |
| **Donor / CSR Observer** | `donor@shomonnoy.org` | `Donor@2026!` | Read-only analytics, partnership transparency, CSV/JSON open data export |

---

## Local Setup, Build & Repeatable Testing Instructions

### Prerequisites
* Node.js 20+ and npm 10+
* A PostgreSQL database URL (e.g., Neon, Supabase, or local PostgreSQL)

### Step-by-Step Setup
```bash
# 1. Install dependencies
npm install

# 2. Create local environment file (NEVER commit .env.local)
cp .env.example .env.local
# Edit .env.local and set DATABASE_URL and JWT_SECRET

# 3. Push Drizzle PostgreSQL schema (8 indexed tables)
npm run db:push

# 4. Seed synthetic Bangladesh SDG 17 demonstration data (idempotent)
npm run db:seed

# 5. Run repeatable automated test suite (Vitest)
npm test

# 6. Type-check, lint, and build for production
npm run typecheck
npm run lint
npm run build

# 7. Start development or production server
npm run dev
# Visit http://localhost:3000 and http://localhost:3000/docs
```

Existing deployments should run `npm run db:push` after upgrading to add the account-level
English/Bengali language preference column before using the language selector.

---

## Architecture Overview
* `src/domain/` — Shared TypeScript domain contracts, UN SDG 17.17 constants, and Zod validation schemas.
* `src/lib/coordination/engine.ts` — Pure coordination algorithms: zone coverage & gap severity scoring, duplicate-effort pre-flight analysis, Haversine geospatial distance, and cross-org resource compatibility matching.
* `src/lib/auth/session.ts` — Password hashing (`bcryptjs`), signed HS256 JWT tokens (`jose`), `HttpOnly`/`SameSite=Lax` cookie management, and role helpers.
* `src/lib/security/http.ts` — Sliding-window rate limiter, unified JSON error handling, and CSV formula-injection sanitizer.
* `src/lib/db/` — Drizzle ORM PostgreSQL schema (`schema.ts`), pooled connection (`index.ts`), and idempotent synthetic seeder (`seed.ts`).
* `src/services/coordination.service.ts` — Service layer enforcing RBAC, object-level authorization (IDOR protection), atomic stock updates, and immutable audit logging.
* `src/app/api/` — 17 REST route handlers + `/api/health` + `/api/openapi`.

---

## Mandatory Disclosures (Section 3.4 & 5.1)

### Synthetic / Simulated Data Notice
All 12 Bangladesh district crisis figures, 6 organizations, 15 missions, 7 shareable resource inventories, 5 demo accounts, and placeholder phone numbers (`+880-1700-000xxx`) are **100% synthetic dummy data** created strictly for safe evaluation. No real personal data (NIDs, real phone numbers, or real beneficiary records) is stored anywhere in the repository or database. All coordination algorithms, PostgreSQL persistence, RBAC checks, and open data exports are live and functional.

### Third-Party Open-Source Libraries & Services
* **Next.js 16, React 19, TypeScript, Tailwind CSS v4** — Web framework, UI styling, shimmer loading skeletons, and API routes.
* **Leaflet + OpenStreetMap / Esri GIS Basemaps** — Real interactive Bangladesh geographic map with Map/Clean GIS/Satellite/Dark styles, non-overlapping pulsing markers, and smart redirect corridors.
* **Drizzle ORM, `pg` (`node-postgres`), Neon PostgreSQL** — Relational SQL schema, parameterized queries, and hosted Postgres persistence.
* **Upstash Redis (`@upstash/redis`) + Built-in L1 LRU Fallback** — Dual-mode caching (`X-Cache: HIT/MISS`) with automatic write-through invalidation and distributed rate limiting (`X-RateLimit-*`).
* **Zod, `jose`, `bcryptjs`** — Input validation, JWT sessions, and password hashing.
* **Recharts, Lucide React** — Interactive Bar & Donut impact charts and UI icons.
* **Vitest** — Repeatable automated testing framework.

### Generative AI Disclosure
* **Tool Used:** Antigravity (Google DeepMind AI coding assistant).
* **AI Tool Contribution:** Assisted with project scaffolding, Drizzle/Zod boilerplate, SVG Bangladesh map coordinates, UI component code generation, and unit test authoring.
* **Team Contribution:** Problem identification within Domain C (UN Target 17.17), Bangladesh relief coordination domain modeling, RBAC workflow & governance rules, Neon PostgreSQL provisioning, manual verification of all role journeys, security review, deployment, and demo presentation.

---

## Known Limitations
* Dual-mode Redis cache & rate limiter runs in-memory LRU when `UPSTASH_REDIS_REST_URL` is not configured, and automatically switches to distributed Upstash Redis when configured.
* Live Leaflet map renders accurate district/upazila coordinates via CARTO/OpenStreetMap tiles; future roadmap adds union-level GeoJSON boundaries and offline-first PWA sync for low-connectivity chars.
* Self-registration and external email verification are disabled in this preliminary build so judges can test all roles immediately using the pre-seeded credentials.

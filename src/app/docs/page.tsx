"use client";

import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  Code2,
  Cpu,
  Database,
  ExternalLink,
  KeyRound,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { ROLE_LABELS, SDG_METADATA } from "@/domain/types";
import { DEMO_ACCOUNTS } from "@/lib/db/demo-accounts";
import { CopyButton } from "@/components/CopyButton";
import { useLanguage } from "@/components/LanguageProvider";

const API_ENDPOINTS = [
  { method: "GET", path: "/api/health", role: "Public", desc: "Service & Neon PostgreSQL health status + entity counts." },
  { method: "GET", path: "/api/openapi", role: "Public", desc: "OpenAPI 3.0.3 JSON specification for all endpoints." },
  { method: "GET", path: "/api/overview", role: "Public", desc: "Live zone coverage summaries, KPIs, missions, resources & partnerships." },
  { method: "POST", path: "/api/auth/login", role: "Public", desc: "Authenticate with email & password; sets HttpOnly JWT cookie." },
  { method: "POST", path: "/api/auth/logout", role: "Authenticated", desc: "Clear session cookie safely." },
  { method: "GET", path: "/api/auth/me", role: "Public", desc: "Returns current signed-in session user or null." },
  { method: "PUT", path: "/api/auth/preferences", role: "Authenticated", desc: "Save the signed-in user's English or Bengali language preference." },
  { method: "POST", path: "/api/missions/conflict-check", role: "Public", desc: "Pre-flight overlap risk analysis + Haversine redirect suggestions." },
  { method: "POST", path: "/api/missions", role: "ORGANIZATION, ADMIN", desc: "Launch a coordinated mission with overlap tagging & audit log." },
  { method: "PATCH", path: "/api/missions/:id/redirect", role: "Owner Org, ADMIN", desc: "Redirect an overserved mission to a critical-gap zone." },
  { method: "GET", path: "/api/resources/match", role: "Public", desc: "Match shareable cross-org resources by zone proximity & category." },
  { method: "POST", path: "/api/resources", role: "ORGANIZATION, ADMIN", desc: "Publish surplus assets to the shared partner pool." },
  { method: "POST", path: "/api/partnerships", role: "ORGANIZATION, ADMIN", desc: "Request shared resources from another partner organization." },
  { method: "PATCH", path: "/api/partnerships/:id", role: "Provider Org, ADMIN", desc: "Approve/decline partnership request (deducts stock atomically)." },
  { method: "POST", path: "/api/field-reports", role: "FIELD_COORDINATOR, ADMIN", desc: "Submit ground-truth need gap or verified delivery check-in." },
  { method: "PATCH", path: "/api/admin/organizations/:id/verify", role: "ADMIN only", desc: "Verify or revoke partner organization badge." },
  { method: "GET", path: "/api/admin/audit-logs", role: "ADMIN only", desc: "Read immutable governance audit trail." },
  { method: "GET", path: "/api/export?format=csv|json", role: "Public", desc: "Download Open SDG 17 Impact Ledger (CSV formula-injection safe)." },
];

export default function DocsPage() {
  const { t } = useLanguage();
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
            {t("UN SDG")} {SDG_METADATA.sdgNumber} · {t("Target")} {SDG_METADATA.unTargetNumber}
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2.5">
          <BookOpen className="h-7 w-7 text-emerald-600 shrink-0" />
          {t("Shomonnoy (সমন্বয়) — System Documentation & Judge Guide")}
        </h1>
        <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
          {t("Complete technical overview, pre-created RBAC demo credentials, local setup & automated test instructions, REST API specification, mandatory third-party/AI disclosures, synthetic data labeling, and known limitations.")}
        </p>
        <div className="flex flex-wrap gap-2 pt-2">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
          >
            {t("Test Demo Login")}
          </Link>
          <Link
            href="/workspace"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
          >
            {t("Open Role Workspace")}
          </Link>
          <a
            href="/api/openapi"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold"
          >
            {t("OpenAPI 3.0 JSON")}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href="/api/health"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold"
          >
            {t("Live Health Endpoint")}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>

      {/* 1. Project Overview */}
      <section id="overview" className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900">{t("1. Project Overview & Problem Statement")}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-700 leading-relaxed">
          <div className="space-y-2">
            <h3 className="font-bold text-slate-900">{t("Who Faces the Problem?")}</h3>
            <p>{t("Regional NGOs, university volunteer clubs, corporate CSR teams, local community groups, and underserved disaster-affected households across remote Bangladesh regions (haor wetlands, river chars, coastal islands, and hill tracts).")}</p>
            <h3 className="font-bold text-slate-900 pt-1">{t("The Coordination Gap")}</h3>
            <p>{t("During floods, winter cold waves, and health emergencies, organizations operate in silos—clustering multiple overlapping distributions along accessible highways (120–135%+ oversupply) while remote unions 20–40 km away remain under 25% covered, and surplus boats, blankets, or volunteers go unshared across organizations.")}</p>
          </div>
          <div className="space-y-2">
            <h3 className="font-bold text-slate-900">{t("How Shomonnoy Solves It (UN Target 17.17)")}</h3>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
              <li>
                <strong>{t("Live Coverage Gap & Overlap Map")}:</strong> {t("Real-time geospatial coverage")}
                {t("percentage and 0–100 gap severity scoring across 12 Bangladesh zones.")}
              </li>
              <li>
                <strong>{t("Pre-Flight Duplication Detector & Smart Redirects")}:</strong> {t("Automatically")}
                {t("flags overlapping missions and suggests nearby high-gap zones using Haversine distance.")}
              </li>
              <li>
                <strong>{t("Cross-Organization Resource Sharing Pool")}:</strong> {t("Compatibility matcher +")}
                {t("two-organization partnership approval workflow with atomic stock updates.")}
              </li>
              <li>
                <strong>{t("Ground-Truth Field Verification & Open Data")}:</strong> {t("Field coordinators")}
                {t("update unmet gaps and verified deliveries live, exportable as open CSV/JSON.")}
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 2. Role-Based Demo Credentials */}
      <section id="credentials" className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-emerald-600" />
            {t("2. Role-Based Demo Credentials (All Roles Ready Immediately)")}
          </h2>
          <Link href="/login" className="text-xs font-bold text-emerald-700 hover:underline">
            {t("Go to 1-Click Login Page →")}
          </Link>
        </div>
        <p className="text-xs text-slate-600">
          {t("Every account below is pre-seeded in Neon PostgreSQL with bcrypt-hashed passwords. No registration, email verification, or manual approval is required.")}
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-2.5 px-3 font-bold">{t("Role")}</th>
                <th className="py-2.5 px-3 font-bold">{t("Email")}</th>
                <th className="py-2.5 px-3 font-bold">{t("Password")}</th>
                <th className="py-2.5 px-3 font-bold">{t("What Evaluators Can Test")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {DEMO_ACCOUNTS.map((acc) => (
                <tr key={acc.email} className="align-top">
                  <td className="py-3 px-3">
                    <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                      {t(ROLE_LABELS[acc.role])}
                    </span>
                    <div className="text-[11px] text-slate-500 mt-1">{acc.organizationName}</div>
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-900">
                    <div className="flex items-center gap-1.5">
                      <span>{acc.email}</span>
                      <CopyButton text={acc.email} label={t("Email")} />
                    </div>
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-900">
                    <div className="flex items-center gap-1.5">
                      <span>{acc.password}</span>
                      <CopyButton text={acc.password} label={t("Pass")} />
                    </div>
                  </td>
                  <td className="py-3 px-3 text-slate-600 max-w-sm">{t(acc.testScope)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. System Architecture & Setup */}
      <section id="setup" className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <Terminal className="h-5 w-5 text-emerald-600" />
          {t("3. System Architecture, Setup & Repeatable Tests")}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="rounded-xl bg-slate-900 text-slate-100 p-4 font-mono space-y-1.5 overflow-x-auto">
            <p className="text-emerald-400 font-bold"># 1. Install dependencies</p>
            <p>npm install</p>
            <p className="text-emerald-400 font-bold pt-2"># 2. Configure environment</p>
            <p>cp .env.example .env.local</p>
            <p className="text-slate-400"># Set DATABASE_URL (PostgreSQL) &amp; JWT_SECRET</p>
            <p className="text-emerald-400 font-bold pt-2"># 3. Push schema &amp; seed synthetic data</p>
            <p>npm run db:push</p>
            <p>npm run db:seed</p>
            <p className="text-emerald-400 font-bold pt-2"># 4. Run repeatable automated tests &amp; build</p>
            <p>npm test</p>
            <p>npm run typecheck &amp;&amp; npm run lint &amp;&amp; npm run build</p>
            <p className="text-emerald-400 font-bold pt-2"># 5. Start local server</p>
            <p>npm run dev</p>
          </div>
          <div className="space-y-3 text-slate-700 leading-relaxed">
            <div className="rounded-xl border border-slate-200 p-3.5">
              <p className="font-bold text-slate-900 flex items-center gap-1.5">
                <Database className="h-4 w-4 text-emerald-600" />
                {t("Clean Layered Architecture")}
              </p>
              <ul className="list-disc pl-4 mt-1.5 space-y-1">
                  <li><code>src/domain/</code> — {t("Domain types, UN SDG 17 metadata, strict Zod schemas")}</li>
                  <li><code>src/lib/coordination/</code> — {t("Pure coverage, gap-severity, overlap & Haversine matching engine")}</li>
                  <li><code>src/lib/auth/</code> &amp; <code>src/lib/security/</code> — {t("bcrypt, HS256 JWT HttpOnly cookies, rate limiter, CSV injection guard")}</li>
                  <li><code>src/lib/db/</code> — {t("Drizzle ORM PostgreSQL schema (8 indexed tables) & idempotent seeder")}</li>
                  <li><code>src/services/</code> — {t("Business logic & object-level RBAC authorization")}</li>
                  <li><code>src/app/api/</code> — {t("18 REST route handlers with unified JSON envelopes")}</li>
              </ul>
            </div>
            <div className="rounded-xl border border-slate-200 p-3.5">
              <p className="font-bold text-slate-900 flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                {t("Security Safeguards")}
              </p>
              <p className="mt-1">{t("Parameterized Drizzle SQL queries (zero SQL injection), strict CSP/HSTS/X-Frame-Options headers, Zod input validation, per-client rate limiting, IDOR checks on mission redirect & partnership approval, and zero committed secrets.")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. REST API Reference */}
      <section id="api" className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Code2 className="h-5 w-5 text-emerald-600" />
            {t("4. REST API Reference")}
          </h2>
          <a
            href="/api/openapi"
            target="_blank"
            rel="noreferrer"
            className="text-xs font-bold text-emerald-700 hover:underline"
          >
            {t("Download OpenAPI Spec →")}
          </a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-2 px-3 font-bold">{t("Method")}</th>
                <th className="py-2 px-3 font-bold">{t("Endpoint")}</th>
                <th className="py-2 px-3 font-bold">{t("Access / Role")}</th>
                <th className="py-2 px-3 font-bold">{t("Description")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {API_ENDPOINTS.map((ep) => (
                <tr key={`${ep.method}-${ep.path}`}>
                  <td className="py-2 px-3 font-mono font-bold text-emerald-700">{ep.method}</td>
                  <td className="py-2 px-3 font-mono text-slate-900">{ep.path}</td>
                  <td className="py-2 px-3 text-slate-600">{t(ep.role)}</td>
                  <td className="py-2 px-3 text-slate-700">{t(ep.desc)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. Mandatory Third-Party, AI & Simulated Data Disclosures */}
      <section id="disclosures" className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <Cpu className="h-5 w-5 text-emerald-600" />
          {t("5. Third-Party Libraries, Generative AI & Synthetic Data Disclosures")}
        </h2>

        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-950 flex gap-2.5">
          <AlertCircle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">{t("Explicit Synthetic / Simulated Data Label (Section 3.4 & 5.1)")}</p>
            <p>
              {t("All 12 Bangladesh district relief scenarios, affected household estimates, 6 demo organizations, 15 missions, 7 shareable resource inventories, 5 pre-created user accounts, and synthetic phone numbers (")}
              <code>+880-1700-000xxx</code>
              {t(") are")}
              {" "}
              <strong>{t("100% synthetic demonstration data")}</strong>{" "}
              {t("authored for safe evaluation. No real personal data (NIDs, real phone numbers, or real beneficiary identities) is used. All coordination algorithms, database mutations, RBAC guards, and CSV/JSON exports are fully real and live.")}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-700">
          <div className="rounded-xl border border-slate-200 p-4 space-y-2">
            <h3 className="font-bold text-slate-900">{t("Third-Party Open-Source Libraries & Infra")}</h3>
            <ul className="list-disc pl-4 space-y-1">
              <li><strong>Next.js 16 &amp; React 19:</strong> {t("Full-stack App Router & REST API handlers")}</li>
              <li><strong>TypeScript &amp; Tailwind CSS v4:</strong> {t("Type safety & responsive UI styling")}</li>
              <li><strong>Leaflet + OpenStreetMap / Esri GIS Basemaps:</strong> {t("Real interactive Bangladesh geographic map with Map/Clean GIS/Satellite/Dark layers & redirect corridors")}</li>
              <li><strong>Drizzle ORM + node-postgres (pg) + Neon PostgreSQL:</strong> {t("Relational SQL persistence")}</li>
              <li><strong>Upstash Redis SDK + L1 LRU Cache:</strong> {t("Dual-mode caching")} (<code>X-Cache</code>) &amp; {t("distributed rate limiting")} (<code>X-RateLimit-*</code>)</li>
              <li><strong>Zod, jose, bcryptjs:</strong> {t("Schema validation, HS256 JWT sessions, password hashing")}</li>
              <li><strong>Recharts &amp; Lucide React:</strong> {t("Interactive bar & donut impact charts + accessible icons")}</li>
              <li><strong>Vitest:</strong> {t("Automated unit & security/cache test runner")}</li>
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 space-y-2">
            <h3 className="font-bold text-slate-900">{t("Generative AI Tool Disclosure")}</h3>
            <p>
              <strong>{t("Tool Used")}:</strong> Antigravity (Google DeepMind coding assistant).
            </p>
            <p>
              <strong>{t("What the AI Tool Assisted With")}:</strong> {t("Accelerating project scaffolding, TypeScript/Drizzle boilerplate, SVG Bangladesh outline geometry, UI component drafts, and Vitest test case generation.")}
            </p>
            <p>
              <strong>{t("What Our Team Designed, Built & Verified")}:</strong> {t("Framed the Bangladesh aid-overlap vs. remote-char gap problem, defined RBAC roles & partnership governance workflows, provisioned Neon PostgreSQL, verified live calculations/endpoints, authored demo script & deployment.")}
            </p>
          </div>
        </div>
      </section>

      {/* 6. Known Limitations */}
      <section id="limitations" className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-3">
        <h2 className="text-lg font-extrabold text-slate-900">{t("6. Known Limitations & Roadmap")}</h2>
        <ul className="list-disc pl-5 text-xs sm:text-sm text-slate-700 space-y-1.5">
          <li>
            <strong>{t("Optional Redis Backend")}:</strong> {t("Uses Upstash Redis automatically when")}{" "}
            <code>UPSTASH_REDIS_REST_URL</code> &amp; <code>UPSTASH_REDIS_REST_TOKEN</code> are set,
            {t("and seamlessly falls back to an in-memory LRU TTL cache and rate limiter when omitted.")}
          </li>
          <li>
            <strong>{t("Union-Level Offline PWA Sync")}:</strong> {t("Current live map displays accurate district/upazila coordinates via Leaflet & CARTO tiles; roadmap adds union-level GeoJSON polygons and offline IndexedDB field sync for zero-signal chars.")}
          </li>
          <li>
            <strong>{t("Pre-Seeded Demo Accounts")}:</strong> {t("Public self-registration and email/SMS OTP verification are intentionally disabled so evaluators can test all roles immediately.")}
          </li>
        </ul>
      </section>
    </div>
  );
}

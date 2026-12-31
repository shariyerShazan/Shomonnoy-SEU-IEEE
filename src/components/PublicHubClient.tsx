"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  Handshake,
  MapPin,
  Package,
  Radio,
  ShieldAlert,
  Sparkles,
  Users,
} from "lucide-react";
import type {
  CrisisType,
  ResourceMatchCandidate,
  ZoneCoverageSummary,
} from "@/domain/types";
import { CATEGORY_LABELS, CRISIS_LABELS } from "@/domain/types";
import { BangladeshGapMap } from "./BangladeshGapMap";
import { ImpactCharts } from "./ImpactCharts";
import { RedirectSimulatorCard } from "./RedirectSimulatorCard";
import { useLanguage } from "./LanguageProvider";

export interface OverviewPayload {
  kpis: {
    totalZones: number;
    criticalGapZones: number;
    overservedZones: number;
    verifiedOrganizations: number;
    pendingOrganizations: number;
    activeMissions: number;
    redirectedMissions: number;
    activePartnerships: number;
    pendingPartnerships: number;
    totalShareableResources: number;
    totalHouseholdsAffected: number;
    totalEffectiveNeed: number;
    totalPlannedUnits: number;
    totalDeliveredUnits: number;
    overallCoveragePercent: number;
  };
  zones: ZoneCoverageSummary[];
  missions: Array<{
    id: string;
    title: string;
    organizationId: string;
    organizationName: string;
    organizationVerified: boolean;
    zoneId: string;
    zoneName: string;
    district: string;
    category: string;
    plannedUnits: number;
    deliveredUnits: number;
    volunteersAssigned: number;
    status: string;
    overlapFlag: string;
    overlapNotes: string | null;
    startDate: string;
    endDate: string;
  }>;
  resources: Array<{
    id: string;
    title: string;
    ownerOrgId: string;
    ownerOrgName: string;
    ownerOrgVerified: boolean;
    zoneId: string;
    stagedZoneName: string;
    category: string;
    quantityTotal: number;
    quantityAvailable: number;
    unit: string;
    status: string;
    description: string;
  }>;
  partnerships: Array<{
    id: string;
    resourceId: string;
    resourceTitle: string;
    resourceUnit: string;
    providerOrgId: string;
    providerOrgName: string;
    requesterOrgId: string;
    requesterOrgName: string;
    targetZoneId: string;
    targetZoneName: string;
    requestedQuantity: number;
    purpose: string;
    status: string;
    decisionNote: string | null;
  }>;
  fieldReports: Array<{
    id: string;
    zoneId: string;
    zoneName: string;
    district: string;
    reportType: string;
    urgentCategory: string;
    reportedGapUnits: number;
    verifiedDeliveredUnits: number;
    summary: string;
  }>;
}

export function PublicHubClient({
  initialData,
  cacheBackend = "memory-lru",
}: {
  initialData: OverviewPayload;
  cacheBackend?: string;
}) {
  const { t } = useLanguage();
  const [data] = useState<OverviewPayload>(initialData);
  const [crisisFilter, setCrisisFilter] = useState<CrisisType | "ALL">("ALL");
  const [selectedZoneId, setSelectedZoneId] = useState<string>(
    initialData.zones[0]?.zoneId ?? "zone-tahirpur"
  );
  const [matchesState, setMatchesState] = useState<{
    zoneId: string;
    items: ResourceMatchCandidate[];
  }>({ zoneId: "", items: [] });

  const filteredZones = useMemo(() => {
    if (crisisFilter === "ALL") return data.zones;
    return data.zones.filter((z) => z.crisisType === crisisFilter);
  }, [data.zones, crisisFilter]);

  const selectedZone = useMemo(() => {
    return (
      filteredZones.find((z) => z.zoneId === selectedZoneId) ??
      filteredZones[0] ??
      data.zones[0]
    );
  }, [filteredZones, selectedZoneId, data.zones]);

  const zoneMissions = useMemo(() => {
    if (!selectedZone) return [];
    return data.missions.filter((m) => m.zoneId === selectedZone.zoneId);
  }, [data.missions, selectedZone]);

  useEffect(() => {
    if (!selectedZone) return;
    let active = true;
    const targetId = selectedZone.zoneId;
    fetch(`/api/resources/match?zoneId=${encodeURIComponent(targetId)}&category=ALL`)
      .then((res) => res.json())
      .then((json) => {
        if (active) {
          setMatchesState({
            zoneId: targetId,
            items: json?.ok ? json.data.matches.slice(0, 3) : [],
          });
        }
      })
      .catch(() => {
        if (active) {
          setMatchesState({ zoneId: targetId, items: [] });
        }
      });
    return () => {
      active = false;
    };
  }, [selectedZone]);

  const loadingMatches = Boolean(selectedZone && matchesState.zoneId !== selectedZone.zoneId);
  const matches = matchesState.items;

  return (
    <div className="mx-auto w-full max-w-7xl px-3 py-4 space-y-4 sm:px-6 sm:py-6 sm:space-y-6 lg:px-8">
      <section className="dashboard-hero relative overflow-hidden rounded-3xl border border-emerald-900/40 text-white">
        <div className="relative grid gap-6 p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-10 lg:p-10">
          <div className="min-w-0 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/30 bg-emerald-300/10 px-3 py-1.5 text-emerald-100">
                <span className="h-2 w-2 rounded-full bg-emerald-300" />
                {t("Bangladesh coordination hub")}
              </span>
            </div>
            <div className="space-y-2">
              <h1 className="max-w-3xl text-3xl font-bold tracking-tight leading-tight sm:text-4xl lg:text-5xl">
                {t("Relief coordination")} <span className="text-emerald-300">{t("dashboard")}</span>
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
                {t("Explore coverage gaps, track partner activity, and coordinate shared resources across Bangladesh.")}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Link href="/workspace" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-300 px-4 text-sm font-bold text-emerald-950 transition hover:bg-emerald-200">
                {t("Open workspace")} <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="/api/export?format=csv" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 text-sm font-semibold transition hover:bg-white/20">
                <Download className="h-4 w-4" /> {t("Export CSV")}
              </a>
              <Link href="/docs" className="inline-flex min-h-11 items-center justify-center rounded-xl px-3 text-sm font-semibold text-emerald-100 hover:bg-white/10">{t("Guide")}</Link>
            </div>
          </div>
          <div className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm lg:w-60">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-100">
              <Activity className="h-4 w-4" /> {t("National coverage")}
            </div>
            <p className="mt-2 text-3xl font-bold tabular-nums">{data.kpis.overallCoveragePercent}%</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/20" aria-hidden="true">
              <div className="h-full rounded-full bg-emerald-300" style={{ width: `${Math.min(100, data.kpis.overallCoveragePercent)}%` }} />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-200">{t("Synthetic demonstration data")}</p>
            <p className="mt-1 text-xs text-slate-300">{t("Cache:")} {cacheBackend}</p>
          </div>
        </div>
      </section>

      {/* Live KPI Cards with Semantic Accent Bars */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm hover:shadow-md transition relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-rose-500" />
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>{t("Critical Gap Zones")}</span>
            <ShieldAlert className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2.5 text-3xl font-extrabold text-rose-600 tabular-nums">
            {data.kpis.criticalGapZones}
            <span className="text-sm font-semibold text-slate-400"> / {data.kpis.totalZones}</span>
          </p>
          <p className="text-[11px] text-slate-500 mt-1">{t("Under 35% need coverage")}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm hover:shadow-md transition relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-violet-600" />
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>{t("Overlap Alert Hubs")}</span>
            <AlertTriangle className="h-4 w-4 text-violet-600" />
          </div>
          <p className="mt-2.5 text-3xl font-extrabold text-violet-700 tabular-nums">
            {data.kpis.overservedZones}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">{t("Exceeding 110% (redirectable)")}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm hover:shadow-md transition relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-emerald-600" />
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>{t("Active Partnerships")}</span>
            <Handshake className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2.5 text-3xl font-extrabold text-emerald-700 tabular-nums">
            {data.kpis.activePartnerships}
            <span className="text-xs font-bold text-amber-600 ml-1.5">
              +{data.kpis.pendingPartnerships} {t("pending")}
            </span>
          </p>
          <p className="text-[11px] text-slate-500 mt-1">{t("Cross-org shared resources")}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm hover:shadow-md transition relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-teal-500" />
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>{t("Verified Partners")}</span>
            <Users className="h-4 w-4 text-teal-600" />
          </div>
          <p className="mt-2.5 text-3xl font-extrabold text-slate-900 tabular-nums">
            {data.kpis.verifiedOrganizations}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {data.kpis.activeMissions} {t("active coordinated missions")}
          </p>
        </div>

        <div className="col-span-2 sm:col-span-1 bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm hover:shadow-md transition relative overflow-hidden lg:col-span-1">
          <div className="absolute top-0 inset-x-0 h-1 bg-blue-600" />
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>{t("National Coverage")}</span>
            <CheckCircle2 className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2.5 text-3xl font-extrabold text-slate-900 tabular-nums">
            {data.kpis.overallCoveragePercent}%
          </p>
          <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
            {data.kpis.totalDeliveredUnits.toLocaleString()} /{" "}
            {data.kpis.totalEffectiveNeed.toLocaleString()} {t("units verified")}
          </p>
        </div>
      </section>

      {/* Crisis Filter Chips */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-slate-500 mr-1">{t("Filter by Crisis Sector:")}</span>
        {(
          [
            "ALL",
            "FLOOD_RELIEF",
            "WINTER_AID",
            "MEDICAL_CAMP",
            "SHELTER_WASH",
            "EDUCATION_RECOVERY",
          ] as const
        ).map((type) => (
          <button
            key={type}
            type="button"
            aria-pressed={crisisFilter === type}
            onClick={() => setCrisisFilter(type)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
              crisisFilter === type
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:bg-slate-50"
            }`}
          >
            {type === "ALL" ? t("All Sectors") : t(CRISIS_LABELS[type])}
          </button>
        ))}
      </div>

      {/* Main Split: Real Leaflet Bangladesh Geo-Map (7 cols) + Zone Intelligence Inspector (5 cols) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="min-w-0 lg:col-span-7 space-y-4">
          <BangladeshGapMap
            zones={filteredZones}
            selectedZoneId={selectedZone?.zoneId ?? ""}
            onSelectZone={setSelectedZoneId}
          />

          {/* Quick Zone Selector Strip */}
          <div className="surface-card p-4">
            <p className="text-xs font-extrabold text-slate-700 mb-2.5">
              {t("Quick Inspect Zones (Ranked by Gap Severity Score)")}
            </p>
            <div className="flex flex-wrap gap-2">
              {filteredZones.map((z) => {
                const active = z.zoneId === selectedZone?.zoneId;
                const dotColor =
                  z.statusBand === "CRITICAL_GAP"
                    ? "bg-rose-500"
                    : z.statusBand === "UNDERSERVED"
                      ? "bg-amber-500"
                      : z.statusBand === "OVERSERVED"
                        ? "bg-violet-600"
                        : "bg-emerald-500";
                return (
                  <button
                    key={z.zoneId}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedZoneId(z.zoneId)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer tabular-nums ${
                      active
                        ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${dotColor}`} />
                    {z.name} · {z.coveragePercent}%
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Selected Zone Intelligence Sidebar */}
        {selectedZone && (
          <div className="min-w-0 lg:col-span-5 space-y-4">
            <div className="surface-card p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                    <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                    {selectedZone.district} {t("District")} · {selectedZone.division} {t("Division")}
                  </div>
                  <h2 className="text-xl font-extrabold text-slate-900 mt-0.5 tracking-tight">
                    {selectedZone.name}
                  </h2>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {t(CRISIS_LABELS[selectedZone.crisisType])} · {t("Access")}:{" "}
                    <strong className="text-slate-700">
                      {selectedZone.accessibilityLevel.replace("_", " ")}
                    </strong>
                  </p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border shrink-0 ${
                    selectedZone.statusBand === "CRITICAL_GAP"
                      ? "bg-rose-50 text-rose-700 border-rose-200"
                      : selectedZone.statusBand === "OVERSERVED"
                        ? "bg-violet-50 text-violet-700 border-violet-200"
                        : selectedZone.statusBand === "UNDERSERVED"
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-emerald-50 text-emerald-700 border-emerald-200"
                  }`}
                >
                  {t(selectedZone.statusBand.replace("_", " "))}
                </span>
              </div>

              {/* Coverage Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex flex-col gap-1 text-xs font-bold tabular-nums min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between">
                  <span className="text-slate-600">{t("Need Coverage")}</span>
                  <span className="text-slate-900">
                    {selectedZone.coveragePercent}% ({selectedZone.totalPlannedUnits} /{" "}
                    {selectedZone.totalEffectiveNeed} units)
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      selectedZone.statusBand === "CRITICAL_GAP"
                        ? "bg-rose-600"
                        : selectedZone.statusBand === "OVERSERVED"
                          ? "bg-violet-600"
                          : selectedZone.statusBand === "UNDERSERVED"
                            ? "bg-amber-500"
                            : "bg-emerald-600"
                    }`}
                    style={{ width: `${Math.min(100, selectedZone.coveragePercent)}%` }}
                  />
                </div>
              </div>

              {/* Key Zone Metrics */}
              <div className="grid grid-cols-2 gap-2.5 text-center tabular-nums sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-2.5">
                  <p className="text-[11px] font-medium text-slate-500">{t("Gap Score")}</p>
                  <p className="text-lg font-extrabold text-slate-900">
                    {selectedZone.gapSeverityScore}
                    <span className="text-xs font-normal text-slate-400">/100</span>
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-2.5">
                  <p className="text-[11px] font-medium text-slate-500">{t("Households")}</p>
                  <p className="text-lg font-extrabold text-slate-900">
                    {selectedZone.estimatedAffectedHouseholds.toLocaleString()}
                  </p>
                </div>
                <div className="col-span-2 rounded-xl bg-slate-50 border border-slate-100 p-2.5 sm:col-span-1">
                  <p className="text-[11px] font-medium text-slate-500">{t("Active Orgs")}</p>
                  <p className="text-lg font-extrabold text-slate-900">
                    {selectedZone.participatingOrgCount}
                  </p>
                </div>
              </div>

              {selectedZone.duplicationRisk !== "NONE" && (
                <div className="rounded-xl bg-violet-50 border border-violet-200 p-3 text-xs text-violet-900 flex gap-2">
                  <AlertTriangle className="h-4 w-4 text-violet-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">
                      {t(`${selectedZone.duplicationRisk} Duplication Risk Detected`)}
                    </p>
                    <p className="mt-0.5 text-violet-800">
                      {selectedZone.activeMissionCount} {t("missions are clustered here")} (
                      {selectedZone.coveragePercent}% {t("coverage). Use the simulator below or Workspace to redirect surplus aid to nearby underserved zones.")}
                    </p>
                  </div>
                </div>
              )}

              {/* Active Missions in Selected Zone */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  {t("Active Missions in")} {selectedZone.name} ({zoneMissions.length})
                </h3>
                {zoneMissions.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">
                    {t("No active missions yet. Urgent coordination needed!")}
                  </p>
                ) : (
                  <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                    {zoneMissions.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-xl border border-slate-200/80 p-3 text-xs bg-slate-50/70"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-bold text-slate-900">{m.title}</p>
                          <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-bold text-slate-700 shrink-0 tabular-nums">
                            {m.plannedUnits} units
                          </span>
                        </div>
                        <p className="text-slate-600 mt-1 tabular-nums">
                          {m.organizationName} · Delivered {m.deliveredUnits}/{m.plannedUnits}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Algorithmic Smart Resource Matcher with Shimmer Skeletons */}
              <div className="pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5" />
                    {t("Smart Partner Resource Matches")}
                  </h3>
                  <Link
                    href="/workspace"
                    className="text-[11px] font-bold text-emerald-700 hover:underline"
                  >
                    {t("Request Share →")}
                  </Link>
                </div>

                {loadingMatches ? (
                  <div className="space-y-2" aria-busy="true" aria-label={t("Loading resource matches")}>
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-slate-100 p-3 space-y-2 bg-slate-50/60"
                      >
                        <div className="flex justify-between">
                          <div className="h-3.5 w-44 rounded skeleton-shimmer" />
                          <div className="h-4 w-16 rounded-full skeleton-shimmer" />
                        </div>
                        <div className="h-3 w-56 rounded skeleton-shimmer" />
                      </div>
                    ))}
                  </div>
                ) : matches.length === 0 ? (
                  <p className="text-xs text-slate-500">{t("No shareable resources available.")}</p>
                ) : (
                  <div className="space-y-2">
                    {matches.map((match) => (
                      <div
                        key={match.resourceId}
                        className="rounded-xl border border-emerald-200/70 bg-emerald-50/40 p-2.5 text-xs hover:bg-emerald-50/80 transition"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-bold text-slate-900">{match.resourceTitle}</span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold shrink-0 tabular-nums">
                            {match.compatibilityScore}% {t("Match")}
                          </span>
                        </div>
                        <p className="text-slate-600 mt-0.5 tabular-nums">
                          {match.ownerOrgName} · {match.quantityAvailable} {match.unit} ·{" "}
                          <strong>{match.distanceKm} km</strong> {t("away")}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Interactive "What-If" Aid Redistribution Simulator */}
      <RedirectSimulatorCard zones={data.zones} />

      {/* Dual Interactive Analytics Charts */}
      <ImpactCharts zones={data.zones} />

      {/* Bottom Grid: Active Partnerships + Field Ground-Truth Reports */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-card p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Package className="h-4 w-4 text-emerald-600" />
              {t("Cross-Organization Partnerships (SDG 17.17)")}
            </h3>
            <Link
              href="/workspace"
              className="text-xs font-bold text-emerald-700 hover:underline"
            >
              {t("Manage in Workspace →")}
            </Link>
          </div>
          <div className="space-y-3">
            {data.partnerships.slice(0, 5).map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-slate-200/80 hover:border-emerald-200 p-3.5 text-xs space-y-1.5 transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">
                    {p.requestedQuantity} {p.resourceUnit} · {p.resourceTitle}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      p.status === "APPROVED" || p.status === "COMPLETED"
                        ? "bg-emerald-100 text-emerald-800"
                        : p.status === "PENDING"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {t(p.status)}
                  </span>
                </div>
                <p className="text-slate-600">
                  <strong>{p.providerOrgName}</strong> → <strong>{p.requesterOrgName}</strong> {t("for")}{" "}
                  <span className="font-semibold text-slate-800">{p.targetZoneName}</span>
                </p>
                <p className="text-slate-500">{p.purpose}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Radio className="h-4 w-4 text-rose-600" />
              {t("Latest Ground-Truth Field Reports")}
            </h3>
            <a
              href="/api/export?format=json"
              className="text-xs font-bold text-slate-600 hover:underline"
            >
              {t("Open JSON Feed →")}
            </a>
          </div>
          <div className="space-y-3">
            {data.fieldReports.slice(0, 5).map((r) => (
              <div
                key={r.id}
                className="rounded-xl border border-slate-200/80 hover:border-slate-300 p-3.5 text-xs space-y-1.5 transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">
                    {r.zoneName} ({r.district})
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      r.reportType === "NEED_ASSESSMENT"
                        ? "bg-rose-100 text-rose-800"
                        : "bg-blue-100 text-blue-800"
                    }`}
                  >
                    {r.reportType === "NEED_ASSESSMENT"
                      ? `+${r.reportedGapUnits} ${t("Gap Units")}`
                      : `${t("Verified")} ${r.verifiedDeliveredUnits} ${t("Delivered")}`}
                  </span>
                </div>
                <p className="text-slate-500">
                  {t("Category:")}{" "}
                  <strong className="text-slate-700">
                    {t(
                      CATEGORY_LABELS[r.urgentCategory as keyof typeof CATEGORY_LABELS] ??
                        r.urgentCategory
                    )}
                  </strong>
                </p>
                <p className="text-slate-700 leading-relaxed">{r.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

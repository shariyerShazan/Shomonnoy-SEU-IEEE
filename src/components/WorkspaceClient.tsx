"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
  ClipboardList,
  Download,
  Handshake,
  Lock,
  PackagePlus,
  PlusCircle,
  Radio,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import type {
  MissionConflictAnalysis,
  ResourceMatchCandidate,
  SessionUser,
} from "@/domain/types";
import { CATEGORY_LABELS, ROLE_LABELS } from "@/domain/types";
import { DEMO_ACCOUNTS } from "@/lib/db/demo-accounts";
import type { OverviewPayload } from "./PublicHubClient";

interface AuditLogItem {
  id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
  createdAt: string;
}

interface WorkspacePayload extends OverviewPayload {
  organizations: Array<{
    id: string;
    name: string;
    type: string;
    district: string;
    verified: boolean;
    memberCount: number;
    contactEmail: string;
  }>;
}

type TabKey = "missions" | "partnerships" | "field" | "admin";

export function WorkspaceClient({
  initialUser,
  initialData,
}: {
  initialUser: SessionUser | null;
  initialData: WorkspacePayload;
}) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(initialUser);
  const [data, setData] = useState<WorkspacePayload>(initialData);
  const [activeTab, setActiveTab] = useState<TabKey>(() => {
    if (initialUser?.role === "ADMIN") return "admin";
    if (initialUser?.role === "FIELD_COORDINATOR") return "field";
    return "missions";
  });
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Mission Planner form state (defaults to Sunamganj Sadar to demonstrate live Duplicate Alert!)
  const [missionTitle, setMissionTitle] = useState("Emergency Dry Ration & Clean Water Drop");
  const [missionZoneId, setMissionZoneId] = useState("zone-sunamganj-sadar");
  const [missionCategory, setMissionCategory] = useState("FOOD_WATER");
  const [missionUnits, setMissionUnits] = useState(250);
  const [missionVolunteers, setMissionVolunteers] = useState(18);
  const [conflict, setConflict] = useState<MissionConflictAnalysis | null>(null);

  // Share Resource form state
  const [resTitle, setResTitle] = useState("");
  const [resZoneId, setResZoneId] = useState("zone-dhaka-korail");
  const [resCategory, setResCategory] = useState("FOOD_WATER");
  const [resQty, setResQty] = useState(150);
  const [resUnit, setResUnit] = useState("packs");
  const [resDesc, setResDesc] = useState("");

  // Smart Resource Request state
  const [matchZoneId, setMatchZoneId] = useState("zone-tahirpur");
  const [matchCategory, setMatchCategory] = useState("ALL");
  const [matchState, setMatchState] = useState<{
    key: string;
    items: ResourceMatchCandidate[];
  }>({ key: "", items: [] });
  const [requestQtyMap, setRequestQtyMap] = useState<Record<string, number>>({});
  const [requestPurposeMap, setRequestPurposeMap] = useState<Record<string, string>>({});

  // Mission Search & Filter
  const [missionSearch, setMissionSearch] = useState("");
  const [missionFilter, setMissionFilter] = useState<"ALL" | "OVERLAP">("ALL");

  // Field Report form state
  const [reportType, setReportType] = useState<"NEED_ASSESSMENT" | "DELIVERY_CHECKIN">(
    "NEED_ASSESSMENT"
  );
  const [reportZoneId, setReportZoneId] = useState("zone-kurigram-chilmari");
  const [reportMissionId, setReportMissionId] = useState<string>(
    initialData.missions[0]?.id ?? ""
  );
  const [reportCategory, setReportCategory] = useState("SHELTER_WINTER");
  const [reportGapUnits, setReportGapUnits] = useState(120);
  const [reportDeliveredUnits, setReportDeliveredUnits] = useState(80);
  const [reportSummary, setReportSummary] = useState("");

  // Admin Audit Logs
  const [auditState, setAuditState] = useState<{
    loaded: boolean;
    items: AuditLogItem[];
  }>({ loaded: false, items: [] });

  const refreshData = useCallback(async () => {
    const res = await fetch("/api/overview", { cache: "no-store" });
    const json = await res.json();
    if (json?.ok) {
      setData(json.data);
    }
  }, []);

  // Pre-flight duplicate-effort check whenever zone or planned units change
  useEffect(() => {
    let active = true;
    fetch("/api/missions/conflict-check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ zoneId: missionZoneId, plannedUnits: Number(missionUnits) || 10 }),
    })
      .then((r) => r.json())
      .then((j) => {
        if (active && j?.ok) {
          setConflict(j.data.analysis);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [missionZoneId, missionUnits, data.missions.length]);

  const matchQueryKey = `${matchZoneId}:${matchCategory}:${user?.organizationId ?? "pub"}:${data.resources.length}`;

  // Resource matcher whenever zone/category changes
  useEffect(() => {
    let active = true;
    fetch(
      `/api/resources/match?zoneId=${encodeURIComponent(matchZoneId)}&category=${encodeURIComponent(
        matchCategory
      )}`,
      { cache: "no-store" }
    )
      .then((r) => r.json())
      .then((j) => {
        if (active) {
          setMatchState({
            key: matchQueryKey,
            items: j?.ok ? j.data.matches : [],
          });
        }
      })
      .catch(() => {
        if (active) setMatchState({ key: matchQueryKey, items: [] });
      });
    return () => {
      active = false;
    };
  }, [matchZoneId, matchCategory, matchQueryKey]);

  const loadingMatches = matchState.key !== matchQueryKey;
  const matchResults = matchState.items;

  // Fetch audit logs when Admin opens Admin tab
  useEffect(() => {
    if (user?.role !== "ADMIN" || activeTab !== "admin") return;
    let active = true;
    fetch("/api/admin/audit-logs", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (active) {
          setAuditState({
            loaded: true,
            items: j?.ok ? j.data.logs : [],
          });
        }
      })
      .catch(() => {
        if (active) setAuditState({ loaded: true, items: [] });
      });
    return () => {
      active = false;
    };
  }, [user?.role, activeTab, data]);

  const loadingAudits = user?.role === "ADMIN" && activeTab === "admin" && !auditState.loaded;
  const auditLogs = auditState.items;

  async function quickSwitchRole(email: string, password: string) {
    setBusy(true);
    setToast(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setToast({ type: "err", text: json.error || "Could not switch role" });
        return;
      }
      const nextUser: SessionUser = json.data.user;
      setUser(nextUser);
      if (nextUser.role === "ADMIN") setActiveTab("admin");
      else if (nextUser.role === "FIELD_COORDINATOR") setActiveTab("field");
      else setActiveTab("missions");
      setToast({
        type: "ok",
        text: `Signed in as ${nextUser.name} (${ROLE_LABELS[nextUser.role]})`,
      });
      window.dispatchEvent(new Event("shomonnoy-auth-changed"));
      await refreshData();
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleLaunchMission(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setToast(null);
    try {
      const res = await fetch("/api/missions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: missionTitle,
          zoneId: missionZoneId,
          category: missionCategory,
          plannedUnits: Number(missionUnits),
          volunteersAssigned: Number(missionVolunteers),
          startDate: "2026-12-31",
          endDate: "2027-01-07",
          overrideOverlap: true,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setToast({ type: "err", text: json.error || "Failed to launch mission" });
        return;
      }
      setToast({
        type: "ok",
        text: `Mission launched! Live map & gap scores updated (Duplication Risk: ${json.data.conflict.duplicationRisk}).`,
      });
      await refreshData();
    } finally {
      setBusy(false);
    }
  }

  async function handleRedirectMission(missionId: string, targetZoneId: string) {
    setBusy(true);
    setToast(null);
    try {
      const res = await fetch(`/api/missions/${encodeURIComponent(missionId)}/redirect`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetZoneId,
          reason: "Redirected via Shomonnoy overlap detector to relieve underserved zone.",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setToast({ type: "err", text: json.error || "Redirect failed" });
        return;
      }
      setToast({
        type: "ok",
        text: `Mission redirected to ${json.data.targetZoneName}! Overlap reduced.`,
      });
      await refreshData();
    } finally {
      setBusy(false);
    }
  }

  async function handlePublishResource(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setToast(null);
    try {
      const res = await fetch("/api/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: resTitle,
          zoneId: resZoneId,
          category: resCategory,
          quantityTotal: Number(resQty),
          unit: resUnit,
          description: resDesc,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setToast({ type: "err", text: json.error || "Failed to share resource" });
        return;
      }
      setResTitle("");
      setResDesc("");
      setToast({ type: "ok", text: "Surplus resource published to the shared partner pool!" });
      await refreshData();
    } finally {
      setBusy(false);
    }
  }

  async function handleRequestPartnership(resource: ResourceMatchCandidate) {
    const qty = requestQtyMap[resource.resourceId] ?? Math.min(20, resource.quantityAvailable);
    const purpose =
      requestPurposeMap[resource.resourceId]?.trim() ||
      `Joint cross-organization deployment to serve urgent gap in ${
        data.zones.find((z) => z.zoneId === matchZoneId)?.name ?? "target zone"
      }.`;

    setBusy(true);
    setToast(null);
    try {
      const res = await fetch("/api/partnerships", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resourceId: resource.resourceId,
          targetZoneId: matchZoneId,
          requestedQuantity: Number(qty),
          purpose,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setToast({ type: "err", text: json.error || "Could not submit partnership request" });
        return;
      }
      setToast({
        type: "ok",
        text: `Joint partnership request sent to ${resource.ownerOrgName}! Switch to their account to approve it.`,
      });
      await refreshData();
    } finally {
      setBusy(false);
    }
  }

  async function handleDecidePartnership(
    partnershipId: string,
    status: "APPROVED" | "DECLINED"
  ) {
    setBusy(true);
    setToast(null);
    try {
      const res = await fetch(`/api/partnerships/${encodeURIComponent(partnershipId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          decisionNote:
            status === "APPROVED"
              ? "Approved for immediate cross-organization joint deployment."
              : "Declined due to local reserve priority.",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setToast({ type: "err", text: json.error || "Action failed" });
        return;
      }
      setToast({
        type: "ok",
        text: `Partnership ${status.toLowerCase()}! Resource inventory & audit log updated.`,
      });
      await refreshData();
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmitFieldReport(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setToast(null);
    try {
      const res = await fetch("/api/field-reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          zoneId: reportZoneId,
          missionId: reportType === "DELIVERY_CHECKIN" ? reportMissionId : null,
          reportType,
          urgentCategory: reportCategory,
          reportedGapUnits: reportType === "NEED_ASSESSMENT" ? Number(reportGapUnits) : 0,
          verifiedDeliveredUnits:
            reportType === "DELIVERY_CHECKIN" ? Number(reportDeliveredUnits) : 0,
          summary: reportSummary,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setToast({ type: "err", text: json.error || "Could not submit field report" });
        return;
      }
      setReportSummary("");
      setToast({
        type: "ok",
        text: "Ground-truth field report recorded! Zone coverage & gap scores recalculated live.",
      });
      await refreshData();
    } finally {
      setBusy(false);
    }
  }

  async function handleVerifyOrg(orgId: string, verified: boolean) {
    setBusy(true);
    setToast(null);
    try {
      const res = await fetch(`/api/admin/organizations/${encodeURIComponent(orgId)}/verify`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verified }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setToast({ type: "err", text: json.error || "Verification update failed" });
        return;
      }
      setToast({
        type: "ok",
        text: verified
          ? "Organization verified and logged in Audit Trail!"
          : "Organization verification revoked.",
      });
      await refreshData();
    } finally {
      setBusy(false);
    }
  }

  const canManageOrg = user?.role === "ORGANIZATION" || user?.role === "ADMIN";
  const canSubmitField = user?.role === "FIELD_COORDINATOR" || user?.role === "ADMIN";
  const isAdmin = user?.role === "ADMIN";

  const criticalZones = data.zones.filter((z) => z.statusBand === "CRITICAL_GAP");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Role Status & Quick Judge Switcher Bar */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-slate-900">
                Role-Based Coordination Workspace
              </h1>
              {user && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  {ROLE_LABELS[user.role]}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 mt-1">
              {user
                ? `Active session: ${user.name} (${user.email})${
                    user.organizationName ? ` · ${user.organizationName}` : ""
                  }`
                : "Not signed in yet — pick any demo role below to test RBAC permissions live."}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={refreshData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh Live DB
            </button>
            <a
              href="/api/export?format=csv"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" />
              Open CSV
            </a>
          </div>
        </div>

        {/* 1-Click Judge Role Switcher */}
        <div className="pt-3 border-t border-slate-100">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            1-Click Judge Role Switcher (Tests Server-Side RBAC &amp; Cross-Org Approval)
          </p>
          <div className="flex flex-wrap gap-2">
            {DEMO_ACCOUNTS.map((acc) => {
              const isCurrent = user?.email === acc.email;
              return (
                <button
                  key={acc.email}
                  type="button"
                  disabled={busy}
                  onClick={() => quickSwitchRole(acc.email, acc.password)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                    isCurrent
                      ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50"
                  }`}
                >
                  {ROLE_LABELS[acc.role]}:{" "}
                  <span className="opacity-85">
                    {acc.organizationName?.split(" (")[0] ?? acc.name.split(" (")[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {toast && (
        <div
          role="status"
          className={`rounded-xl px-4 py-3 text-xs font-semibold border flex items-center justify-between ${
            toast.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-rose-50 border-rose-200 text-rose-900"
          }`}
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-xs underline ml-4 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Workspace Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {(
          [
            { key: "missions", label: "Mission Planner & Overlap Detector", icon: PlusCircle },
            { key: "partnerships", label: "Shared Resource Pool & Partnerships", icon: Handshake },
            { key: "field", label: "Field Ground-Truth Reports", icon: Radio },
            { key: "admin", label: "Admin Governance & Audit Logs", icon: ShieldCheck },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                active
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: MISSIONS + LIVE OVERLAP DETECTOR */}
      {activeTab === "missions" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Launch Mission with Live Conflict Analysis
            </h2>

            {!canManageOrg ? (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 space-y-2">
                <p className="font-bold flex items-center gap-1.5">
                  <Lock className="h-4 w-4" />
                  Organization or Admin Role Required
                </p>
                <p>
                  You are currently{" "}
                  {user ? `signed in as ${ROLE_LABELS[user.role]}` : "not signed in"}. Use the
                  1-Click Role Switcher above to switch to{" "}
                  <strong>Haor Relief Network</strong> or <strong>SEU Civic Volunteers</strong>.
                </p>
              </div>
            ) : (
              <form onSubmit={handleLaunchMission} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mission Title
                  </label>
                  <input
                    type="text"
                    required
                    value={missionTitle}
                    onChange={(e) => setMissionTitle(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:border-emerald-600 outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Target Zone
                    </label>
                    <select
                      value={missionZoneId}
                      onChange={(e) => setMissionZoneId(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white"
                    >
                      {data.zones.map((z) => (
                        <option key={z.zoneId} value={z.zoneId}>
                          {z.name} ({z.coveragePercent}% cov)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Aid Category
                    </label>
                    <select
                      value={missionCategory}
                      onChange={(e) => setMissionCategory(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white"
                    >
                      <option value="FOOD_WATER">Food &amp; Safe Water</option>
                      <option value="MEDICAL">Medical &amp; ORS Kits</option>
                      <option value="SHELTER_WINTER">Shelter &amp; Winter Aid</option>
                      <option value="BOAT_RESCUE">Rescue Boats &amp; Transport</option>
                      <option value="EDUCATION_TECH">Education &amp; Solar Tech</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Planned Aid Units
                    </label>
                    <input
                      type="number"
                      min={10}
                      max={50000}
                      value={missionUnits}
                      onChange={(e) => setMissionUnits(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Volunteers Assigned
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={5000}
                      value={missionVolunteers}
                      onChange={(e) => setMissionVolunteers(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                    />
                  </div>
                </div>

                {/* Live Pre-Flight Conflict Detection Panel */}
                {conflict && (
                  <div
                    className={`rounded-xl p-3.5 text-xs border space-y-2.5 ${
                      conflict.duplicationRisk === "HIGH"
                        ? "bg-rose-50 border-rose-300 text-rose-950"
                        : conflict.duplicationRisk === "MODERATE"
                          ? "bg-amber-50 border-amber-300 text-amber-950"
                          : "bg-emerald-50 border-emerald-200 text-emerald-950"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {conflict.duplicationRisk === "NONE" ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="font-bold">
                          Pre-Flight Check: {conflict.duplicationRisk} Duplication Risk (
                          {conflict.currentCoveragePercent}% → {conflict.projectedCoveragePercent}%)
                        </p>
                        <p className="mt-0.5 opacity-90">
                          {conflict.warningMessage ??
                            `${conflict.zoneName} has significant unmet need. No overlap detected!`}
                        </p>
                      </div>
                    </div>

                    {conflict.suggestions.length > 0 && (
                      <div className="pt-2 border-t border-rose-200/70 space-y-1.5">
                        <p className="font-bold text-[11px] uppercase tracking-wider">
                          Smart Redirect Recommendations (1-Click):
                        </p>
                        {conflict.suggestions.map((s) => (
                          <div
                            key={s.targetZoneId}
                            className="flex items-center justify-between gap-2 bg-white/80 rounded-lg p-2 border border-rose-200/60"
                          >
                            <div>
                              <p className="font-bold text-slate-900">
                                {s.targetZoneName} ({s.currentCoveragePercent}% cov)
                              </p>
                              <p className="text-[11px] text-slate-600">
                                {s.distanceKm} km away · +{s.estimatedAdditionalHouseholdsHelped}{" "}
                                households helped
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setMissionZoneId(s.targetZoneId)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shrink-0 cursor-pointer"
                            >
                              Switch Zone
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition cursor-pointer disabled:opacity-60"
                >
                  {busy ? "Saving to PostgreSQL..." : "Launch Coordinated Mission"}
                </button>
              </form>
            )}
          </div>

          {/* Right: Active Missions List with 1-Click Redirect for Flagged Overlap */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900">
                Active Missions Across Bangladesh ({data.missions.length})
              </h2>
              <Link href="/" className="text-xs font-semibold text-emerald-700 hover:underline">
                View on Live Map →
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[180px]">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={missionSearch}
                  onChange={(e) => setMissionSearch(e.target.value)}
                  placeholder="Search mission, org, or district..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:border-emerald-500 outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => setMissionFilter("ALL")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  missionFilter === "ALL"
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setMissionFilter("OVERLAP")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  missionFilter === "OVERLAP"
                    ? "bg-violet-700 text-white"
                    : "bg-violet-50 text-violet-800 hover:bg-violet-100"
                }`}
              >
                Overlap Alerts Only
              </button>
            </div>

            <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
              {data.missions
                .filter((m) => {
                  if (missionFilter === "OVERLAP" && m.overlapFlag === "NONE") return false;
                  if (!missionSearch.trim()) return true;
                  const q = missionSearch.toLowerCase();
                  return (
                    m.title.toLowerCase().includes(q) ||
                    m.organizationName.toLowerCase().includes(q) ||
                    m.zoneName.toLowerCase().includes(q) ||
                    m.district.toLowerCase().includes(q)
                  );
                })
                .map((m) => {
                const canRedirect =
                  (user?.role === "ADMIN" ||
                    (user?.role === "ORGANIZATION" && user.organizationId === m.organizationId)) &&
                  m.overlapFlag !== "NONE" &&
                  criticalZones.length > 0;

                const bestRedirectTarget = criticalZones[0];

                return (
                  <div
                    key={m.id}
                    className="rounded-xl border border-slate-200 p-3.5 text-xs space-y-2 bg-slate-50/50"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-sm text-slate-900">{m.title}</p>
                        <p className="text-slate-600 mt-0.5">
                          <strong>{m.organizationName}</strong> · {m.zoneName} ({m.district})
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {m.overlapFlag !== "NONE" && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-100 text-violet-800 border border-violet-200">
                            {m.overlapFlag} OVERLAP
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-800">
                          {m.deliveredUnits}/{m.plannedUnits} units
                        </span>
                      </div>
                    </div>

                    {m.overlapNotes && (
                      <p className="text-[11px] text-violet-800 bg-violet-50 border border-violet-100 rounded-lg px-2.5 py-1.5">
                        {m.overlapNotes}
                      </p>
                    )}

                    {canRedirect && bestRedirectTarget && (
                      <div className="pt-1 flex justify-end">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleRedirectMission(m.id, bestRedirectTarget.zoneId)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-700 hover:bg-violet-800 text-white text-[11px] font-bold cursor-pointer"
                        >
                          <ArrowRightLeft className="h-3.5 w-3.5" />
                          Redirect to {bestRedirectTarget.name} ({bestRedirectTarget.coveragePercent}% cov)
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SHARED RESOURCE POOL & CROSS-ORG PARTNERSHIPS */}
      {activeTab === "partnerships" && (
        <div className="space-y-6">
          {/* Incoming / Active Partnership Requests */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Handshake className="h-5 w-5 text-emerald-600" />
              Joint Partnership Requests &amp; Approvals ({data.partnerships.length})
            </h2>
            <p className="text-xs text-slate-500">
              Only the resource-owning organization (or Platform Admin) can approve/decline incoming requests—enforced with server-side object-level authorization.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {data.partnerships.map((p) => {
                const canDecide =
                  p.status === "PENDING" &&
                  (user?.role === "ADMIN" ||
                    (user?.role === "ORGANIZATION" && user.organizationId === p.providerOrgId));

                return (
                  <div
                    key={p.id}
                    className="rounded-xl border border-slate-200 p-4 text-xs space-y-2 bg-slate-50/50"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold text-sm text-slate-900">
                        {p.requestedQuantity} {p.resourceUnit} · {p.resourceTitle}
                      </p>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                          p.status === "APPROVED"
                            ? "bg-emerald-100 text-emerald-800"
                            : p.status === "PENDING"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>
                    <p className="text-slate-600">
                      Provider: <strong>{p.providerOrgName}</strong> → Requester:{" "}
                      <strong>{p.requesterOrgName}</strong>
                    </p>
                    <p className="text-slate-600">
                      Target Zone: <strong>{p.targetZoneName}</strong>
                    </p>
                    <p className="text-slate-700">{p.purpose}</p>
                    {p.decisionNote && (
                      <p className="text-[11px] italic text-slate-500">Note: {p.decisionNote}</p>
                    )}

                    {canDecide && (
                      <div className="pt-2 flex items-center gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDecidePartnership(p.id, "APPROVED")}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approve &amp; Allocate Stock
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDecidePartnership(p.id, "DECLINED")}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-300 text-rose-700 hover:bg-rose-50 font-bold text-xs cursor-pointer"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Smart Matcher & Request Panel */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-emerald-600" />
                  Smart Cross-Org Resource Matcher
                </h2>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={matchZoneId}
                    onChange={(e) => setMatchZoneId(e.target.value)}
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                  >
                    {data.zones.map((z) => (
                      <option key={z.zoneId} value={z.zoneId}>
                        Target: {z.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={matchCategory}
                    onChange={(e) => setMatchCategory(e.target.value)}
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="ALL">All Categories</option>
                    {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                {loadingMatches ? (
                  <div className="space-y-3" aria-busy="true">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="rounded-xl border border-slate-100 p-4 space-y-2.5">
                        <div className="flex justify-between">
                          <div className="h-4 w-56 rounded skeleton-shimmer" />
                          <div className="h-5 w-20 rounded-full skeleton-shimmer" />
                        </div>
                        <div className="h-3 w-72 rounded skeleton-shimmer" />
                        <div className="h-8 w-full rounded-lg skeleton-shimmer" />
                      </div>
                    ))}
                  </div>
                ) : (
                  matchResults.map((r) => (
                  <div
                    key={r.resourceId}
                    className="rounded-xl border border-slate-200 p-4 text-xs space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-sm text-slate-900">{r.resourceTitle}</p>
                        <p className="text-slate-600">
                          {r.ownerOrgName} · Available:{" "}
                          <strong>
                            {r.quantityAvailable} {r.unit}
                          </strong>{" "}
                          · Staged at {r.stagedZoneName} ({r.distanceKm} km)
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white font-bold text-[11px] shrink-0">
                        {r.compatibilityScore}% Match
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {r.matchReasons.map((reason) => (
                        <span
                          key={reason}
                          className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-medium"
                        >
                          {reason}
                        </span>
                      ))}
                    </div>

                    {canManageOrg && (
                      <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row gap-2">
                        <input
                          type="number"
                          min={1}
                          max={r.quantityAvailable}
                          value={requestQtyMap[r.resourceId] ?? Math.min(20, r.quantityAvailable)}
                          onChange={(e) =>
                            setRequestQtyMap((prev) => ({
                              ...prev,
                              [r.resourceId]: Number(e.target.value),
                            }))
                          }
                          className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                          aria-label="Requested quantity"
                        />
                        <input
                          type="text"
                          placeholder="Joint mission purpose..."
                          value={requestPurposeMap[r.resourceId] ?? ""}
                          onChange={(e) =>
                            setRequestPurposeMap((prev) => ({
                              ...prev,
                              [r.resourceId]: e.target.value,
                            }))
                          }
                          className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                        />
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleRequestPartnership(r)}
                          className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer shrink-0"
                        >
                          Request Share
                        </button>
                      </div>
                    )}
                  </div>
                  ))
                )}
              </div>
            </div>

            {/* Publish New Surplus Resource Form */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                <PackagePlus className="h-4 w-4 text-emerald-600" />
                Publish Surplus Asset to Partner Pool
              </h2>
              {!canManageOrg ? (
                <p className="text-xs text-slate-500">
                  Switch to a Partner Organization or Admin role to publish shareable assets.
                </p>
              ) : (
                <form onSubmit={handlePublishResource} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Resource Title
                    </label>
                    <input
                      type="text"
                      required
                      minLength={4}
                      value={resTitle}
                      onChange={(e) => setResTitle(e.target.value)}
                      placeholder="e.g., Portable Solar Water Filters"
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Category
                      </label>
                      <select
                        value={resCategory}
                        onChange={(e) => setResCategory(e.target.value)}
                        className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                      >
                        {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Staging Zone
                      </label>
                      <select
                        value={resZoneId}
                        onChange={(e) => setResZoneId(e.target.value)}
                        className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                      >
                        {data.zones.map((z) => (
                          <option key={z.zoneId} value={z.zoneId}>
                            {z.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Quantity
                      </label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={resQty}
                        onChange={(e) => setResQty(Number(e.target.value))}
                        className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Unit
                      </label>
                      <input
                        type="text"
                        required
                        value={resUnit}
                        onChange={(e) => setResUnit(e.target.value)}
                        placeholder="packs / boats / blankets"
                        className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Description &amp; Handoff Notes
                    </label>
                    <textarea
                      required
                      minLength={10}
                      rows={3}
                      value={resDesc}
                      onChange={(e) => setResDesc(e.target.value)}
                      placeholder="Describe readiness, pickup point, and preferred partner use..."
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer disabled:opacity-60"
                  >
                    Publish to Shared Pool
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: FIELD GROUND-TRUTH REPORTS */}
      {activeTab === "field" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Submit Ground-Truth Field Assessment / Check-In
            </h2>

            {!canSubmitField ? (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900">
                Switch to <strong>Field Coordinator</strong> or <strong>Platform Admin</strong> using
                the 1-Click Role Switcher above to submit live ground-truth updates.
              </div>
            ) : (
              <form onSubmit={handleSubmitFieldReport} className="space-y-3.5">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setReportType("NEED_ASSESSMENT")}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                      reportType === "NEED_ASSESSMENT"
                        ? "bg-rose-600 text-white border-rose-600"
                        : "bg-white text-slate-700 border-slate-200"
                    }`}
                  >
                    Report Unmet Gap
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportType("DELIVERY_CHECKIN")}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                      reportType === "DELIVERY_CHECKIN"
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white text-slate-700 border-slate-200"
                    }`}
                  >
                    Verify Aid Delivery
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Zone</label>
                  <select
                    value={reportZoneId}
                    onChange={(e) => setReportZoneId(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white"
                  >
                    {data.zones.map((z) => (
                      <option key={z.zoneId} value={z.zoneId}>
                        {z.name} ({z.coveragePercent}% cov)
                      </option>
                    ))}
                  </select>
                </div>

                {reportType === "DELIVERY_CHECKIN" && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Mission to Verify
                    </label>
                    <select
                      value={reportMissionId}
                      onChange={(e) => setReportMissionId(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white"
                    >
                      {data.missions.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.title} ({m.deliveredUnits}/{m.plannedUnits})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Urgent Category
                    </label>
                    <select
                      value={reportCategory}
                      onChange={(e) => setReportCategory(e.target.value)}
                      className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                    >
                      {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {reportType === "NEED_ASSESSMENT"
                        ? "Additional Gap Units"
                        : "Verified Units Delivered"}
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={
                        reportType === "NEED_ASSESSMENT" ? reportGapUnits : reportDeliveredUnits
                      }
                      onChange={(e) =>
                        reportType === "NEED_ASSESSMENT"
                          ? setReportGapUnits(Number(e.target.value))
                          : setReportDeliveredUnits(Number(e.target.value))
                      }
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Field Observation Summary
                  </label>
                  <textarea
                    required
                    minLength={10}
                    rows={3}
                    value={reportSummary}
                    onChange={(e) => setReportSummary(e.target.value)}
                    placeholder="e.g., Verified 120 riverside households in outer char without warm blankets..."
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                  />
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer disabled:opacity-60"
                >
                  Submit Ground-Truth Report
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900">
              Field Verification Stream ({data.fieldReports.length})
            </h2>
            {data.fieldReports.map((r) => (
              <div
                key={r.id}
                className="rounded-xl border border-slate-200 p-3.5 text-xs space-y-1 bg-slate-50/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">
                    {r.zoneName} · {r.district}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      r.reportType === "NEED_ASSESSMENT"
                        ? "bg-rose-100 text-rose-800"
                        : "bg-blue-100 text-blue-800"
                    }`}
                  >
                    {r.reportType === "NEED_ASSESSMENT"
                      ? `+${r.reportedGapUnits} Need Units`
                      : `Verified ${r.verifiedDeliveredUnits} Delivered`}
                  </span>
                </div>
                <p className="text-slate-700">{r.summary}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: ADMIN GOVERNANCE & AUDIT LOGS */}
      {activeTab === "admin" && (
        <div className="space-y-6">
          {!isAdmin ? (
            <div className="bg-white rounded-2xl border border-amber-200 p-6 text-sm text-amber-950 space-y-2">
              <p className="font-bold flex items-center gap-2">
                <Lock className="h-4 w-4 text-amber-700" />
                Platform Admin Access Only
              </p>
              <p className="text-xs text-amber-900">
                Organization verification and immutable audit logs are strictly protected by server-side Admin RBAC. Click{" "}
                <strong>Platform Admin</strong> in the Role Switcher above to inspect this panel.
              </p>
            </div>
          ) : (
            <>
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
                <h2 className="text-base font-bold text-slate-900">
                  Partner Organization Verification Queue ({data.organizations.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {data.organizations.map((org) => (
                    <div
                      key={org.id}
                      className="rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-sm text-slate-900">{org.name}</p>
                        <p className="text-slate-500">
                          {org.type} · {org.district} · {org.memberCount} members
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleVerifyOrg(org.id, !org.verified)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer shrink-0 ${
                          org.verified
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-rose-50 hover:text-rose-700"
                            : "bg-emerald-600 text-white hover:bg-emerald-700"
                        }`}
                      >
                        {org.verified ? "Verified ✓ (Revoke)" : "Approve Verification"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <ClipboardList className="h-5 w-5 text-emerald-600" />
                  Immutable Governance Audit Trail ({auditLogs.length})
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2 pr-3 font-bold">Action</th>
                        <th className="py-2 pr-3 font-bold">Actor</th>
                        <th className="py-2 pr-3 font-bold">Role</th>
                        <th className="py-2 pr-3 font-bold">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {loadingAudits
                        ? Array.from({ length: 5 }).map((_, idx) => (
                            <tr key={`sk-${idx}`}>
                              <td className="py-3 pr-3"><div className="h-3.5 w-28 rounded skeleton-shimmer" /></td>
                              <td className="py-3 pr-3"><div className="h-3.5 w-36 rounded skeleton-shimmer" /></td>
                              <td className="py-3 pr-3"><div className="h-3.5 w-20 rounded skeleton-shimmer" /></td>
                              <td className="py-3 pr-3"><div className="h-3.5 w-64 rounded skeleton-shimmer" /></td>
                            </tr>
                          ))
                        : auditLogs.map((log) => (
                        <tr key={log.id}>
                          <td className="py-2.5 pr-3 font-mono font-bold text-emerald-700">
                            {log.action}
                          </td>
                          <td className="py-2.5 pr-3 text-slate-700">{log.actorEmail}</td>
                          <td className="py-2.5 pr-3 text-slate-500">{log.actorRole}</td>
                          <td className="py-2.5 pr-3 text-slate-700">{log.details}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

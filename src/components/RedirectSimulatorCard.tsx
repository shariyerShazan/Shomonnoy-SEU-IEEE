"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, ArrowRightLeft, Sliders, Sparkles, TrendingUp } from "lucide-react";
import type { ZoneCoverageSummary } from "@/domain/types";
import { haversineDistanceKm } from "@/lib/coordination/engine";
import { useLanguage } from "./LanguageProvider";

interface Props {
  zones: ZoneCoverageSummary[];
}

export function RedirectSimulatorCard({ zones }: Props) {
  const { t } = useLanguage();
  const overservedZones = useMemo(
    () => zones.filter((z) => z.statusBand === "OVERSERVED"),
    [zones]
  );
  const criticalZones = useMemo(
    () => zones.filter((z) => z.statusBand === "CRITICAL_GAP"),
    [zones]
  );

  const [sourceId, setSourceId] = useState<string>(
    overservedZones[0]?.zoneId ?? zones[0]?.zoneId ?? ""
  );
  const [targetId, setTargetId] = useState<string>(
    criticalZones[0]?.zoneId ?? zones[1]?.zoneId ?? ""
  );
  const [unitsToShift, setUnitsToShift] = useState<number>(250);

  const source = zones.find((z) => z.zoneId === sourceId) ?? overservedZones[0] ?? zones[0];
  const target = zones.find((z) => z.zoneId === targetId) ?? criticalZones[0] ?? zones[1];

  if (!source || !target) return null;

  const maxShift = Math.max(50, Math.min(500, source.totalPlannedUnits));
  const clampedUnits = Math.min(unitsToShift, maxShift);

  const distanceKm = haversineDistanceKm(source.lat, source.lng, target.lat, target.lng);
  const sourceAfterPct = Math.max(
    0,
    Math.round(((source.totalPlannedUnits - clampedUnits) / source.totalEffectiveNeed) * 100)
  );
  const targetAfterPct = Math.round(
    ((target.totalPlannedUnits + clampedUnits) / target.totalEffectiveNeed) * 100
  );
  const targetRemaining = Math.max(0, target.totalEffectiveNeed - target.totalPlannedUnits);
  const newlyReachedHouseholds = Math.min(clampedUnits, targetRemaining);

  return (
    <section className="relative overflow-hidden rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-white via-indigo-50/40 to-emerald-50/50 p-5 sm:p-6 shadow-sm">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200/80">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[11px] font-bold">
            <Sparkles className="h-3.5 w-3.5" />
            {t("Interactive “What-If” Aid Redistribution Simulator")}
          </div>
          <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
            {t("See How Eliminating Overlap Rescues Underserved Households Instantly")}
          </h2>
          <p className="text-xs text-slate-600">
            {t("Slide to simulate redirecting overlapping relief units from a saturated hub to a remote critical-gap zone.")}
          </p>
        </div>

        <Link
          href="/workspace"
          className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-sm"
        >
          {t("Execute Real Redirect in Workspace")}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-5 items-center">
        {/* Controls */}
        <div className="lg:col-span-5 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-violet-700 mb-1">
                {t("From Overserved Hub")}
              </label>
              <select
                value={source.zoneId}
                onChange={(e) => setSourceId(e.target.value)}
                className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-violet-200 bg-white text-slate-900"
              >
                {(overservedZones.length > 0 ? overservedZones : zones).map((z) => (
                  <option key={z.zoneId} value={z.zoneId}>
                    {z.name} ({z.coveragePercent}%)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-rose-700 mb-1">
                {t("To Critical-Gap Zone")}
              </label>
              <select
                value={target.zoneId}
                onChange={(e) => setTargetId(e.target.value)}
                className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-rose-200 bg-white text-slate-900"
              >
                {(criticalZones.length > 0 ? criticalZones : zones).map((z) => (
                  <option key={z.zoneId} value={z.zoneId}>
                    {z.name} ({z.coveragePercent}%)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700 flex items-center gap-1.5">
                <Sliders className="h-3.5 w-3.5 text-indigo-600" />
                {t("Units to Redirect")}
              </span>
              <span className="font-extrabold text-indigo-700 tabular-nums">
                {clampedUnits} {t("aid units")}
              </span>
            </div>
            <input
              type="range"
              min={50}
              max={maxShift}
              step={10}
              value={clampedUnits}
              onChange={(e) => setUnitsToShift(Number(e.target.value))}
              aria-label="Aid units to redirect"
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-medium">
              <span>50 {t("aid units")}</span>
              <span>{t("Corridor:")} {distanceKm} km {t("direct")}</span>
              <span>{maxShift} {t("aid units")}</span>
            </div>
          </div>
        </div>

        {/* Live Before/After Impact Visuals */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2">
            <p className="text-[11px] font-bold text-violet-700 uppercase tracking-wider">
              {source.district} {t("Overlap")}
            </p>
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-sm font-bold text-slate-400 line-through">
                {source.coveragePercent}%
              </span>
              <ArrowRightLeft className="h-3.5 w-3.5 text-slate-400" />
              <span className="text-2xl font-extrabold text-emerald-700">{sourceAfterPct}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-violet-600 transition-all duration-300"
                style={{ width: `${Math.min(100, sourceAfterPct)}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500">
              {t(sourceAfterPct <= 110 ? "Overlap waste eliminated!" : "Overlap significantly reduced")}
            </p>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2">
            <p className="text-[11px] font-bold text-rose-700 uppercase tracking-wider">
              {target.district} {t("Relief Boost")}
            </p>
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-sm font-bold text-rose-500">{target.coveragePercent}%</span>
              <ArrowRight className="h-3.5 w-3.5 text-emerald-600" />
              <span className="text-2xl font-extrabold text-emerald-700">{targetAfterPct}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${Math.min(100, targetAfterPct)}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500">
              +{targetAfterPct - target.coveragePercent}% {t("coverage jump")}
            </p>
          </div>

          <div className="rounded-xl bg-emerald-950 text-white p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[11px] font-bold text-emerald-300">
              <span>{t("Net New Impact")}</span>
              <TrendingUp className="h-4 w-4" />
            </div>
            <p className="text-3xl font-extrabold tabular-nums mt-2">
              +{newlyReachedHouseholds}
            </p>
            <p className="text-[11px] text-emerald-200 mt-1">
              {t("Additional underserved households reached with zero extra budget")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

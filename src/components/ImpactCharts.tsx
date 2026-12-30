"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ZoneCoverageSummary } from "@/domain/types";
import { useLanguage } from "./LanguageProvider";

interface Props {
  zones: ZoneCoverageSummary[];
}

export function ImpactCharts({ zones }: Props) {
  const { t } = useLanguage();
  const barData = zones.slice(0, 8).map((z) => ({
    name: z.district,
    fullZone: z.name,
    [t("Effective Need")]: z.totalEffectiveNeed,
    [t("Planned Aid")]: z.totalPlannedUnits,
    [t("Verified Delivered")]: z.totalDeliveredUnits,
  }));

  const bandCounts = [
    {
      name: `${t("Critical Gap")} (<35%)`,
      value: zones.filter((z) => z.statusBand === "CRITICAL_GAP").length,
      color: "#e11d48",
    },
    {
      name: `${t("Underserved")} (35–69%)`,
      value: zones.filter((z) => z.statusBand === "UNDERSERVED").length,
      color: "#d97706",
    },
    {
      name: `${t("Balanced")} (70–110%)`,
      value: zones.filter((z) => z.statusBand === "BALANCED").length,
      color: "#059669",
    },
    {
      name: `${t("Overlap Alert")} (>110%)`,
      value: zones.filter((z) => z.statusBand === "OVERSERVED").length,
      color: "#7c3aed",
    },
  ].filter((d) => d.value > 0);

  const surplusUnits = zones
    .filter((z) => z.totalPlannedUnits > z.totalEffectiveNeed)
    .reduce((sum, z) => sum + (z.totalPlannedUnits - z.totalEffectiveNeed), 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Bar Chart */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
              {t("Effective Need vs. Planned & Verified Delivered Aid")}
            </h3>
            <p className="text-xs text-slate-500">
              {t("Top priority districts sorted by real-time gap severity score.")}
            </p>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            Neon PostgreSQL + Cache
          </span>
        </div>

        <div className="h-[290px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} margin={{ top: 8, right: 12, left: -12, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: "#475569", fontWeight: 600 }}
                axisLine={{ stroke: "#cbd5e1" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  color: "#f8fafc",
                  borderRadius: "12px",
                  border: "1px solid #334155",
                  fontSize: "12px",
                }}
                itemStyle={{ color: "#f8fafc" }}
                labelStyle={{ color: "#94a3b8", fontWeight: 700, marginBottom: 4 }}
              />
              <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "6px" }} />
              <Bar dataKey={t("Effective Need")} fill="#e11d48" radius={[5, 5, 0, 0]} name={t("Effective Need")} />
              <Bar dataKey={t("Planned Aid")} fill="#0d9488" radius={[5, 5, 0, 0]} name={t("Planned Aid")} />
              <Bar dataKey={t("Verified Delivered")} fill="#2563eb" radius={[5, 5, 0, 0]} name={t("Verified Delivered")} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Right: Coverage Balance Donut Chart */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 flex flex-col justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
            {t("National Equity & Overlap Balance")}
          </h3>
          <p className="text-xs text-slate-500">
            {t("Distribution of monitored Bangladesh zones by coordination status.")}
          </p>
        </div>

        <div className="h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={bandCounts}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={56}
                outerRadius={84}
                paddingAngle={4}
              >
                {bandCounts.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} stroke="#ffffff" strokeWidth={2} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  color: "#f8fafc",
                  borderRadius: "10px",
                  border: "none",
                  fontSize: "12px",
                }}
                itemStyle={{ color: "#f8fafc" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2 text-xs">
            {bandCounts.map((b) => (
              <div
                key={b.name}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-100"
              >
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 truncate">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: b.color }}
                  />
                  {b.name.split(" (")[0]}
                </span>
                <span className="font-extrabold text-slate-900 tabular-nums">{b.value}</span>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-violet-50 border border-violet-200/80 px-3.5 py-2.5 text-xs text-violet-950 flex items-center justify-between">
            <span className="font-semibold">{t("Redirectable Surplus Detected")}</span>
            <span className="font-extrabold text-violet-800 tabular-nums">
              {surplusUnits.toLocaleString()} units
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

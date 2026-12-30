"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ZoneCoverageSummary } from "@/domain/types";

interface Props {
  zones: ZoneCoverageSummary[];
}

export function ImpactCharts({ zones }: Props) {
  const chartData = zones.slice(0, 8).map((z) => ({
    name: z.district,
    fullZone: z.name,
    Need: z.totalEffectiveNeed,
    Planned: z.totalPlannedUnits,
    Delivered: z.totalDeliveredUnits,
  }));

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Effective Need vs. Planned &amp; Delivered Aid (Top Priority Zones)
          </h3>
          <p className="text-xs text-slate-500">
            Visualizing real-time imbalance between overserved urban centers and remote char/haor gaps.
          </p>
        </div>
        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          Live PostgreSQL Data
        </span>
      </div>

      <div className="h-[290px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: "#475569" }}
              axisLine={{ stroke: "#cbd5e1" }}
            />
            <YAxis tick={{ fontSize: 11, fill: "#475569" }} axisLine={{ stroke: "#cbd5e1" }} />
            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
                fontSize: "12px",
              }}
            />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            <Bar dataKey="Need" fill="#e11d48" radius={[4, 4, 0, 0]} name="Effective Need" />
            <Bar dataKey="Planned" fill="#0d9488" radius={[4, 4, 0, 0]} name="Planned Aid" />
            <Bar dataKey="Delivered" fill="#2563eb" radius={[4, 4, 0, 0]} name="Verified Delivered" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

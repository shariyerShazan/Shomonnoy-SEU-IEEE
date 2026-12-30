"use client";

import type { ZoneCoverageSummary } from "@/domain/types";
import { CRISIS_LABELS } from "@/domain/types";

interface Props {
  zones: ZoneCoverageSummary[];
  selectedZoneId: string;
  onSelectZone: (zoneId: string) => void;
}

function getBandColors(band: ZoneCoverageSummary["statusBand"]) {
  switch (band) {
    case "CRITICAL_GAP":
      return {
        fill: "#e11d48",
        stroke: "#881337",
        ring: "#fb7185",
        badge: "bg-rose-100 text-rose-800 border-rose-200",
        label: "Critical Gap (<35%)",
      };
    case "UNDERSERVED":
      return {
        fill: "#d97706",
        stroke: "#78350f",
        ring: "#fbbf24",
        badge: "bg-amber-100 text-amber-800 border-amber-200",
        label: "Underserved (35–69%)",
      };
    case "BALANCED":
      return {
        fill: "#059669",
        stroke: "#064e3b",
        ring: "#34d399",
        badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
        label: "Balanced (70–110%)",
      };
    case "OVERSERVED":
      return {
        fill: "#7c3aed",
        stroke: "#4c1d95",
        ring: "#a78bfa",
        badge: "bg-violet-100 text-violet-800 border-violet-200",
        label: "Overserved / Overlap (>110%)",
      };
  }
}

export function BangladeshGapMap({ zones, selectedZoneId, onSelectZone }: Props) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Bangladesh Live Coverage Gap &amp; Overlap Map
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Click any zone node to inspect coverage, duplicate risk, and partner resource matches.
          </p>
        </div>
        <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
          {zones.length} Zones Shown · Synthetic Demo Data
        </span>
      </div>

      <div className="relative bg-gradient-to-b from-sky-50/70 via-slate-50 to-teal-50/50 p-3 sm:p-5">
        <svg
          viewBox="0 0 500 620"
          className="w-full max-h-[510px] mx-auto select-none"
          role="img"
          aria-label="Interactive coverage gap and aid overlap map of Bangladesh"
        >
          <defs>
            <linearGradient id="bdLand" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ecfdf5" />
              <stop offset="100%" stopColor="#f0fdfa" />
            </linearGradient>
            <filter id="landShadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#0f172a" floodOpacity="0.08" />
            </filter>
          </defs>

          {/* Subtle lat/lng grid */}
          {[120, 220, 320, 420, 520].map((y) => (
            <line
              key={`h-${y}`}
              x1="20"
              y1={y}
              x2="480"
              y2={y}
              stroke="#cbd5e1"
              strokeWidth="0.6"
              strokeDasharray="4 4"
            />
          ))}
          {[120, 220, 320, 420].map((x) => (
            <line
              key={`v-${x}`}
              x1={x}
              y1="20"
              x2={x}
              y2="590"
              stroke="#cbd5e1"
              strokeWidth="0.6"
              strokeDasharray="4 4"
            />
          ))}

          {/* Stylized Bangladesh country outline */}
          <path
            d="M 105 70 L 145 48 L 175 72 L 210 105 L 222 145 L 272 152 L 335 158 L 395 168 L 442 188 L 428 228 L 392 252 L 352 268 L 348 315 L 368 345 L 385 385 L 428 420 L 456 472 L 452 548 L 434 576 L 418 542 L 400 475 L 366 440 L 334 456 L 296 478 L 258 468 L 222 482 L 166 485 L 122 465 L 116 408 L 106 346 L 86 286 L 78 232 L 108 186 L 94 128 Z"
            fill="url(#bdLand)"
            stroke="#0f766e"
            strokeWidth="2"
            strokeLinejoin="round"
            filter="url(#landShadow)"
          />

          {/* Major rivers (Jamuna, Padma, Meghna) for realistic geographic orientation */}
          <path
            d="M 192 108 Q 202 200 226 276 Q 262 342 308 446"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.55"
          />
          <path
            d="M 104 248 Q 170 282 232 302"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.55"
          />
          <path
            d="M 358 192 Q 316 266 284 352"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.55"
          />

          {/* Division reference watermarks */}
          <text x="148" y="114" className="fill-slate-400 text-[10px] font-semibold uppercase tracking-widest">
            Rangpur
          </text>
          <text x="342" y="150" className="fill-slate-400 text-[10px] font-semibold uppercase tracking-widest">
            Sylhet
          </text>
          <text x="122" y="264" className="fill-slate-400 text-[10px] font-semibold uppercase tracking-widest">
            Rajshahi
          </text>
          <text x="234" y="290" className="fill-slate-400 text-[10px] font-semibold uppercase tracking-widest">
            Dhaka
          </text>
          <text x="126" y="405" className="fill-slate-400 text-[10px] font-semibold uppercase tracking-widest">
            Khulna
          </text>
          <text x="355" y="410" className="fill-slate-400 text-[10px] font-semibold uppercase tracking-widest">
            Chattogram
          </text>
          <text x="195" y="546" className="fill-sky-600/70 text-[11px] font-semibold italic tracking-wide">
            Bay of Bengal
          </text>

          {/* Dashed smart-redirect corridor lines between overserved clusters and nearby critical gaps */}
          <line
            x1="341"
            y1="187"
            x2="316"
            y2="175"
            stroke="#7c3aed"
            strokeWidth="1.5"
            strokeDasharray="3 3"
            opacity="0.6"
          />
          <line
            x1="382"
            y1="206"
            x2="416"
            y2="193"
            stroke="#7c3aed"
            strokeWidth="1.5"
            strokeDasharray="3 3"
            opacity="0.6"
          />

          {/* Interactive Zone Nodes */}
          {zones.map((zone) => {
            const colors = getBandColors(zone.statusBand);
            const isSelected = zone.zoneId === selectedZoneId;
            const radius = isSelected ? 12 : zone.statusBand === "CRITICAL_GAP" ? 10 : 8.5;

            return (
              <g
                key={zone.zoneId}
                transform={`translate(${zone.svgX}, ${zone.svgY})`}
                onClick={() => onSelectZone(zone.zoneId)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectZone(zone.zoneId);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`${zone.name}, ${zone.coveragePercent}% covered, ${CRISIS_LABELS[zone.crisisType]}`}
                className="cursor-pointer focus:outline-none"
              >
                {(zone.statusBand === "CRITICAL_GAP" || zone.statusBand === "OVERSERVED") && (
                  <circle
                    r={radius + 6}
                    fill={colors.ring}
                    opacity="0.35"
                    className="map-pulse-ring"
                  />
                )}

                {isSelected && (
                  <circle
                    r={radius + 5}
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth="2.2"
                    strokeDasharray="3 2"
                  />
                )}

                <circle
                  r={radius}
                  fill={colors.fill}
                  stroke="#ffffff"
                  strokeWidth="2.2"
                />

                {/* Percentage label inside / beside node */}
                <g transform={`translate(0, ${radius + 13})`}>
                  <rect
                    x="-38"
                    y="-9"
                    width="76"
                    height="15"
                    rx="4"
                    fill={isSelected ? "#0f172a" : "#ffffff"}
                    fillOpacity={isSelected ? "0.92" : "0.88"}
                    stroke={isSelected ? "#0f172a" : "#cbd5e1"}
                    strokeWidth="0.8"
                  />
                  <text
                    textAnchor="middle"
                    y="1.5"
                    className={`text-[8.5px] font-bold ${
                      isSelected ? "fill-white" : "fill-slate-800"
                    }`}
                  >
                    {zone.district} · {zone.coveragePercent}%
                  </text>
                </g>
              </g>
            );
          })}
        </svg>

        {/* Legend bar */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-xs bg-white/90 border border-slate-200 rounded-xl px-4 py-2.5">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
            <span className="h-3 w-3 rounded-full bg-rose-600" />
            Critical Gap (&lt;35%)
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
            <span className="h-3 w-3 rounded-full bg-amber-600" />
            Underserved (35–69%)
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
            <span className="h-3 w-3 rounded-full bg-emerald-600" />
            Balanced (70–110%)
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
            <span className="h-3 w-3 rounded-full bg-violet-600" />
            Overserved / Overlap (&gt;110%)
          </span>
        </div>
      </div>
    </div>
  );
}

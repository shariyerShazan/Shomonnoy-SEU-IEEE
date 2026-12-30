"use client";

import dynamic from "next/dynamic";
import type { ZoneCoverageSummary } from "@/domain/types";

export function BangladeshMapSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
        <div className="space-y-2">
          <div className="h-4 w-64 rounded-md skeleton-shimmer" />
          <div className="h-3 w-80 max-w-full rounded-md skeleton-shimmer" />
        </div>
        <div className="h-8 w-40 rounded-xl skeleton-shimmer" />
      </div>
      <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between gap-2">
        <div className="flex gap-2">
          <div className="h-6 w-16 rounded-lg skeleton-shimmer" />
          <div className="h-6 w-28 rounded-lg skeleton-shimmer" />
          <div className="h-6 w-28 rounded-lg skeleton-shimmer" />
        </div>
        <div className="h-6 w-36 rounded-lg skeleton-shimmer" />
      </div>
      <div className="relative h-[490px] sm:h-[540px] w-full skeleton-shimmer flex items-center justify-center">
        <div className="px-4 py-2 rounded-xl bg-white/90 backdrop-blur border border-slate-200 shadow-sm text-xs font-semibold text-slate-600">
          Loading interactive Bangladesh Geo-Map...
        </div>
      </div>
    </div>
  );
}

const DynamicLeafletMap = dynamic(() => import("./BangladeshLeafletMap"), {
  ssr: false,
  loading: () => <BangladeshMapSkeleton />,
});

interface Props {
  zones: ZoneCoverageSummary[];
  selectedZoneId: string;
  onSelectZone: (zoneId: string) => void;
}

export function BangladeshGapMap({ zones, selectedZoneId, onSelectZone }: Props) {
  return (
    <DynamicLeafletMap
      zones={zones}
      selectedZoneId={selectedZoneId}
      onSelectZone={onSelectZone}
    />
  );
}

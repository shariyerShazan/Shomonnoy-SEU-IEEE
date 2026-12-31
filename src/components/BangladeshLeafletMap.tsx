"use client";

import L from "leaflet";
import { useEffect, useMemo, useRef, useState } from "react";
import { Layers, LocateFixed, Route, Sparkles } from "lucide-react";
import type { ZoneCoverageSummary } from "@/domain/types";
import { CRISIS_LABELS } from "@/domain/types";
import { haversineDistanceKm } from "@/lib/coordination/engine";
import { useLanguage } from "./LanguageProvider";

type MapTheme = "standard" | "clean" | "satellite" | "dark";

const TILE_LAYERS: Record<
  MapTheme,
  { url: string; label: string; attribution: string; maxZoom: number }
> = {
  standard: {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    label: "Map",
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 18,
  },
  clean: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    label: "Clean GIS",
    attribution: "Tiles &copy; Esri — Esri, DeLorme, NAVTEQ",
    maxZoom: 16,
  },
  satellite: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    label: "Satellite",
    attribution: "Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics",
    maxZoom: 17,
  },
  dark: {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    label: "Dark",
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 18,
  },
};

function getBandStyle(
  band: ZoneCoverageSummary["statusBand"],
  t: (text: string) => string
) {
  switch (band) {
    case "CRITICAL_GAP":
      return { bg: "#e11d48", pulse: "rgba(225, 29, 72, 0.55)", label: t("Critical Gap") };
    case "UNDERSERVED":
      return { bg: "#d97706", pulse: "rgba(217, 119, 6, 0.35)", label: t("Underserved") };
    case "BALANCED":
      return { bg: "#059669", pulse: "rgba(5, 150, 105, 0.35)", label: t("Balanced") };
    case "OVERSERVED":
      return { bg: "#7c3aed", pulse: "rgba(124, 58, 237, 0.55)", label: t("Overlap Alert") };
  }
}

interface Props {
  zones: ZoneCoverageSummary[];
  selectedZoneId: string;
  onSelectZone: (zoneId: string) => void;
}

const BD_CENTER: [number, number] = [23.72, 90.38];
const BD_ZOOM = 7;

export default function BangladeshLeafletMap({
  zones,
  selectedZoneId,
  onSelectZone,
}: Props) {
  const { t } = useLanguage();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const corridorsLayerRef = useRef<L.LayerGroup | null>(null);

  const [mapTheme, setMapTheme] = useState<MapTheme>("standard");
  const [showCorridors, setShowCorridors] = useState(true);
  const [bandFilter, setBandFilter] = useState<"ALL" | "CRITICAL_GAP" | "OVERSERVED">("ALL");

  const visibleZones = useMemo(() => {
    if (bandFilter === "ALL") return zones;
    return zones.filter((z) => z.statusBand === bandFilter);
  }, [zones, bandFilter]);

  const redirectCorridors = useMemo(() => {
    const overserved = zones.filter((z) => z.statusBand === "OVERSERVED");
    const critical = zones.filter((z) => z.statusBand === "CRITICAL_GAP");
    return overserved
      .map((from) => {
        let bestTarget: ZoneCoverageSummary | null = null;
        let bestDist = Infinity;
        for (const to of critical) {
          const d = haversineDistanceKm(from.lat, from.lng, to.lat, to.lng);
          if (d < bestDist) {
            bestDist = d;
            bestTarget = to;
          }
        }
        return bestTarget ? { from, to: bestTarget, distanceKm: bestDist } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [zones]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: BD_CENTER,
      zoom: BD_ZOOM,
      minZoom: 6,
      maxZoom: 12,
      zoomControl: false,
      scrollWheelZoom: true,
      maxBounds: [
        [20.1, 87.3],
        [27.1, 93.4],
      ],
      maxBoundsViscosity: 0.85,
    });

    L.control.zoom({ position: "bottomright" }).addTo(map);

    const tile = L.tileLayer(TILE_LAYERS.standard.url, {
      attribution: TILE_LAYERS.standard.attribution,
      maxZoom: TILE_LAYERS.standard.maxZoom,
    }).addTo(map);

    tileRef.current = tile;
    corridorsLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      tileRef.current = null;
      markersLayerRef.current = null;
      corridorsLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileRef.current) {
      map.removeLayer(tileRef.current);
    }
    const cfg = TILE_LAYERS[mapTheme];
    tileRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: cfg.maxZoom,
    }).addTo(map);
    tileRef.current.bringToBack();
  }, [mapTheme]);

  useEffect(() => {
    const layer = corridorsLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!showCorridors) return;

    for (const c of redirectCorridors) {
      const polyline = L.polyline(
        [
          [c.from.lat, c.from.lng],
          [c.to.lat, c.to.lng],
        ],
        {
          color: "#7c3aed",
          weight: 3.5,
          opacity: 0.9,
          dashArray: "7 7",
        }
      );

      polyline.bindTooltip(
        `<div style="font-size:11px;line-height:1.4">
          <div style="font-weight:800;color:#c4b5fd">${t("Smart Redirect Corridor")}</div>
          <div>${c.from.name} (${c.from.coveragePercent}%) &rarr; <strong>${c.to.name} (${c.to.coveragePercent}%)</strong></div>
          <div style="color:#94a3b8;margin-top:2px">${c.distanceKm} km ${t("direct")} &middot; ${t("Relieves aid duplication")}</div>
        </div>`,
        { sticky: true, className: "shomonnoy-tooltip" }
      );

      polyline.addTo(layer);
    }
  }, [redirectCorridors, showCorridors, t]);

  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    for (const zone of visibleZones) {
      const style = getBandStyle(zone.statusBand, t);
      const isSelected = zone.zoneId === selectedZoneId;
      const shouldPulse =
        zone.statusBand === "CRITICAL_GAP" || zone.statusBand === "OVERSERVED";

      const icon = L.divIcon({
        className: "",
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        html: `
          <div class="shomonnoy-marker-wrapper">
            ${
              shouldPulse
                ? `<span class="shomonnoy-marker-pulse" style="background:${style.pulse}"></span>`
                : ""
            }
            <div class="shomonnoy-marker-dot ${
              isSelected ? "shomonnoy-marker-selected" : ""
            }" style="background:${style.bg}">
              ${zone.coveragePercent}%
            </div>
          </div>
        `,
      });

      const marker = L.marker([zone.lat, zone.lng], {
        icon,
        zIndexOffset: isSelected ? 1000 : zone.statusBand === "CRITICAL_GAP" ? 500 : 200,
      });

      marker.bindTooltip(
        `<div style="min-width:170px;font-size:11px;line-height:1.45">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:3px">
            <strong style="font-size:12px;color:#fff">${zone.name}</strong>
            <span style="padding:1px 6px;border-radius:999px;background:${style.bg};color:#fff;font-weight:700;font-size:10px">${style.label}</span>
          </div>
          <div style="color:#cbd5e1">${zone.district}, ${zone.division} &middot; ${t(CRISIS_LABELS[zone.crisisType])}</div>
          <div style="margin-top:4px;display:flex;justify-content:space-between;color:#e2e8f0">
            <span>${t("Coverage")}: <strong>${zone.coveragePercent}%</strong></span>
            <span>${t("Gap Score")}: <strong>${zone.gapSeverityScore}/100</strong></span>
          </div>
          <div style="color:#94a3b8;font-size:10px;margin-top:3px">${t("Click to inspect & match resources")}</div>
        </div>`,
        {
          direction: "top",
          offset: [0, -18],
          opacity: 1,
          className: "shomonnoy-tooltip",
        }
      );

      marker.on("click", () => {
        onSelectZone(zone.zoneId);
      });

      marker.addTo(layer);
    }
  }, [visibleZones, selectedZoneId, onSelectZone, t]);

  function handleResetView() {
    mapRef.current?.flyTo(BD_CENTER, BD_ZOOM, { duration: 0.7 });
  }

  function handleFocusSelected() {
    const z = zones.find((item) => item.zoneId === selectedZoneId);
    if (z && mapRef.current) {
      mapRef.current.flyTo([z.lat, z.lng], 9, { duration: 0.75 });
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-3 py-4 sm:px-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-extrabold tracking-tight text-slate-900 sm:text-base">
              {t("Bangladesh Real-Time Relief & Overlap Geo-Map")}
            </h2>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {t("Live GPS")}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            {t("Interactive Bangladesh map (OpenStreetMap & Esri GIS) · Hover or click any marker")}
          </p>
        </div>

        <div className="flex max-w-full flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
          <Layers className="h-3.5 w-3.5 text-slate-500 ml-1.5 mr-0.5" />
          {(["standard", "clean", "satellite", "dark"] as const).map((tileKey) => (
            <button
              key={tileKey}
              type="button"
              onClick={() => setMapTheme(tileKey)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                mapTheme === tileKey
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t(TILE_LAYERS[tileKey].label)}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/90 px-3 py-2.5 text-xs sm:px-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { key: "ALL", label: `All (${zones.length})` },
              {
                key: "CRITICAL_GAP",
                label: `Critical Gaps (${zones.filter((z) => z.statusBand === "CRITICAL_GAP").length})`,
              },
              {
                key: "OVERSERVED",
                label: `Overlap Alerts (${zones.filter((z) => z.statusBand === "OVERSERVED").length})`,
              },
            ] as const
          ).map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setBandFilter(f.key)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                bandFilter === f.key
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              {f.key === "ALL"
                ? `${t("All")} (${zones.length})`
                : f.key === "CRITICAL_GAP"
                  ? `${t("Critical Gaps")} (${zones.filter((z) => z.statusBand === "CRITICAL_GAP").length})`
                  : `${t("Overlap Alerts")} (${zones.filter((z) => z.statusBand === "OVERSERVED").length})`}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowCorridors((prev) => !prev)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
              showCorridors
                ? "bg-violet-50 text-violet-800 border-violet-200"
                : "bg-white text-slate-600 border-slate-200"
            }`}
          >
            <Route className="h-3.5 w-3.5" />
            {t("Corridors")} {showCorridors ? t("ON") : t("OFF")}
          </button>
          <button
            type="button"
            onClick={handleFocusSelected}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 transition cursor-pointer"
            title={t("Zoom to selected zone")}
          >
            <Sparkles className="h-3 w-3 text-emerald-600" />
            {t("Focus")}
          </button>
          <button
            type="button"
            onClick={handleResetView}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 transition cursor-pointer"
            title={t("Reset full Bangladesh view")}
          >
            <LocateFixed className="h-3 w-3" />
            {t("Reset")}
          </button>
        </div>
      </div>

      <div
        className={`relative h-[400px] w-full bg-slate-100 sm:h-[490px] md:h-[540px] ${
          mapTheme === "dark" ? "leaflet-dark-mode" : ""
        }`}
      >
        <div ref={containerRef} className="h-full w-full" />

        <div className="pointer-events-none absolute bottom-3 left-2 right-12 z-[400] flex flex-wrap items-center gap-2 sm:left-3 sm:right-14">
          <div className="pointer-events-auto inline-flex max-w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-slate-200/90 bg-white/92 px-3 py-2 text-[10px] font-semibold text-slate-700 shadow-md backdrop-blur-md sm:text-[11px]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-600" />
              {t("Critical")} (&lt;35%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-600" />
              {t("Underserved")} (35–69%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
              {t("Balanced")} (70–110%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-violet-600" />
              {t("Overlap Alert")} (&gt;110%)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

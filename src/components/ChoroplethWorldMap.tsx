"use client";

import React, { useMemo, useRef, useState } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import worldAtlasRaw from "world-atlas/countries-110m.json";
import { Minus, Plus, RotateCcw } from "lucide-react";

import type {
  MetricMode,
  RegionFilter,
  CountryYearRecord,
} from "@/types/population";

import CountryFlag from "@/components/CountryFlag";

import {
  getTranslations,
  getLocalizedCountryName,
  getLocalizedSubregionLabel,
  type Locale,
} from "@/lib/i18n/translations";
import { cn } from "@/utils/cn";
import { matchesRegionFilter } from "@/utils/regions";
import { formatGrowthRate, formatTooltipPopulation } from "@/utils/formatters";

interface ChoroplethWorldMapProps {
  locale: Locale;
  year: number;
  records: CountryYearRecord[];
  region: RegionFilter;
  metric: MetricMode;
  compareCountries: string[];
  highlightedIso3: string | null;
  onToggleCountry: (iso3: string) => void;
}

interface CountryGeoProperties {
  name?: string;
}

interface TooltipState {
  record: CountryYearRecord;
  x: number;
  y: number;
}

interface ColorStop {
  t: number;
  rgb: [number, number, number];
}

const POP_STOPS: ColorStop[] = [
  { t: 0.0, rgb: [24, 58, 92] }, // deep slate blue
  { t: 0.25, rgb: [28, 108, 152] }, // ocean blue
  { t: 0.5, rgb: [34, 168, 200] }, // cyan-blue
  { t: 0.72, rgb: [52, 205, 214] }, // bright aqua
  { t: 0.86, rgb: [209, 180, 80] }, // warm gold
  { t: 1.0, rgb: [238, 134, 58] }, // warm amber-orange
];

const GROWTH_STOPS: ColorStop[] = [
  { t: 0.0, rgb: [244, 63, 94] }, // coral red (shrinking)
  { t: 0.3, rgb: [51, 65, 85] }, // slate (0%)
  { t: 0.55, rgb: [14, 165, 233] }, // sky blue
  { t: 0.8, rgb: [20, 184, 166] }, // teal
  { t: 1.0, rgb: [52, 211, 153] }, // emerald
];

const MAP_WIDTH = 960;
const MAP_HEIGHT = 440;
const MIN_ZOOM = 1;
const MAX_ZOOM = 4;

function interpolateColor(stops: ColorStop[], t: number): string {
  const clamped = Math.max(0, Math.min(1, t));

  for (let i = 0; i < stops.length - 1; i += 1) {
    const start = stops[i];
    const end = stops[i + 1];
    if (clamped >= start.t && clamped <= end.t) {
      const localT = (clamped - start.t) / (end.t - start.t || 1);
      const r = Math.round(start.rgb[0] + (end.rgb[0] - start.rgb[0]) * localT);
      const g = Math.round(start.rgb[1] + (end.rgb[1] - start.rgb[1]) * localT);
      const b = Math.round(start.rgb[2] + (end.rgb[2] - start.rgb[2]) * localT);
      return `rgb(${r}, ${g}, ${b})`;
    }
  }

  const last = stops[stops.length - 1].rgb;
  return `rgb(${last[0]}, ${last[1]}, ${last[2]})`;
}

function getFillColor(
  record: CountryYearRecord | undefined,
  metric: MetricMode,
  isInRegion: boolean,
): string {
  if (!record) {
    return "#162033";
  }

  if (!isInRegion) {
    return "#182338";
  }

  if (metric === "growth") {
    if (record.growthRate === null || !Number.isFinite(record.growthRate)) {
      return "#1E293B";
    }
    const minRate = -1.5;
    const maxRate = 3.5;
    const t = (record.growthRate - minRate) / (maxRate - minRate);
    return interpolateColor(GROWTH_STOPS, t);
  }

  const minLog = Math.log10(10_000);
  const maxLog = Math.log10(1_450_000_000);
  const safeVal = Math.max(10_000, record.population);
  const t = (Math.log10(safeVal) - minLog) / (maxLog - minLog);
  return interpolateColor(POP_STOPS, t);
}

function buildWorldFeatures(): Array<{
  key: string;
  id: string;
  name: string;
  path: string;
}> {
  const topology = worldAtlasRaw as unknown as Topology<{
    countries: GeometryCollection<CountryGeoProperties>;
  }>;

  const rawGeo = feature(
    topology,
    topology.objects.countries,
  ) as FeatureCollection<Geometry, CountryGeoProperties>;

  const filteredFeatures = rawGeo.features.filter((f) => {
    const id = String(f.id ?? "");
    return id !== "010"; // exclude Antarctica for cleaner dashboard framing
  });

  const collection: FeatureCollection<Geometry, CountryGeoProperties> = {
    type: "FeatureCollection",
    features: filteredFeatures,
  };

  const projection = geoNaturalEarth1().fitExtent(
    [
      [14, 10],
      [MAP_WIDTH - 14, MAP_HEIGHT - 10],
    ],
    collection,
  );
  const pathGenerator = geoPath(projection);

  return filteredFeatures
    .map((f: Feature<Geometry, CountryGeoProperties>, index: number) => {
      const path = pathGenerator(f);
      if (!path) {
        return null;
      }
      const id = f.id ? String(f.id).padStart(3, "0") : "";
      const name = f.properties?.name ?? "";
      return {
        key: id || `${name}-${index}`,
        id,
        name,
        path,
      };
    })
    .filter(
      (
        item,
      ): item is { key: string; id: string; name: string; path: string } => {
        return item !== null;
      },
    );
}

export default function ChoroplethWorldMap({
  locale,
  year,
  records,
  region,
  metric,
  compareCountries,
  highlightedIso3,
  onToggleCountry,
}: ChoroplethWorldMapProps) {
  const t = getTranslations(locale);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragOriginRef = useRef<{
    x: number;
    y: number;
    panX: number;
    panY: number;
  } | null>(null);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  const worldPaths = useMemo(() => buildWorldFeatures(), []);

  const { byCcn3, byNameFallback } = useMemo(() => {
    const ccn3Map = new Map<string, CountryYearRecord>();
    const nameMap = new Map<string, CountryYearRecord>();

    for (const record of records) {
      if (record.ccn3) {
        ccn3Map.set(record.ccn3.padStart(3, "0"), record);
      }
      nameMap.set(record.name.toLowerCase(), record);
    }

    return { byCcn3: ccn3Map, byNameFallback: nameMap };
  }, [records]);

  const compareSet = useMemo(
    () => new Set(compareCountries),
    [compareCountries],
  );

  function resolveRecord(
    id: string,
    featureName: string,
  ): CountryYearRecord | undefined {
    if (id) {
      const matched = byCcn3.get(id);
      if (matched) {
        return matched;
      }
    }

    if (featureName) {
      const lower = featureName.toLowerCase();
      if (lower === "kosovo") {
        return byNameFallback.get("kosovo");
      }
      return byNameFallback.get(lower);
    }

    return undefined;
  }

  function handleZoomIn() {
    setZoom((prev) => Math.min(MAX_ZOOM, Number((prev * 1.35).toFixed(2))));
  }

  function handleZoomOut() {
    setZoom((prev) => {
      const next = Math.max(MIN_ZOOM, Number((prev / 1.35).toFixed(2)));
      if (next === 1) {
        setPan({ x: 0, y: 0 });
      }
      return next;
    });
  }

  function handleResetView() {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }

  function handlePointerDown(event: React.PointerEvent<SVGSVGElement>) {
    if (zoom <= 1) {
      return;
    }
    setIsDragging(true);
    dragOriginRef.current = {
      x: event.clientX,
      y: event.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  }

  function handlePointerMove(event: React.PointerEvent<SVGSVGElement>) {
    if (!isDragging || !dragOriginRef.current) {
      return;
    }
    const dx = event.clientX - dragOriginRef.current.x;
    const dy = event.clientY - dragOriginRef.current.y;
    setPan({
      x: Math.max(-420, Math.min(420, dragOriginRef.current.panX + dx)),
      y: Math.max(-240, Math.min(240, dragOriginRef.current.panY + dy)),
    });
  }

  function handlePointerUp() {
    setIsDragging(false);
    dragOriginRef.current = null;
  }

  function updateTooltipPosition(
    event: React.MouseEvent<SVGPathElement>,
    record: CountryYearRecord,
  ) {
    if (!containerRef.current) {
      return;
    }
    const rect = containerRef.current.getBoundingClientRect();
    const rawX = event.clientX - rect.left + 14;
    const rawY = event.clientY - rect.top - 16;
    const clampedX = Math.max(12, Math.min(rect.width - 246, rawX));
    const clampedY = Math.max(12, Math.min(rect.height - 134, rawY));

    setTooltip({
      record,
      x: clampedX,
      y: clampedY,
    });
  }

  const legendGradient =
    metric === "growth"
      ? "linear-gradient(90deg, #F43F5E 0%, #334155 30%, #0EA5E9 55%, #14B8A6 80%, #34D399 100%)"
      : "linear-gradient(90deg, #183A5C 0%, #1C6C98 28%, #22A8C8 52%, #34CDD6 72%, #D1B450 86%, #EE863A 100%)";

  const growthIsPositive = (tooltip?.record.growthRate ?? 0) >= 0;

  return (
    <section
      id="world-map-panel"
      aria-label={t.mapSectionAria}
      className={cn(
        "rounded-2xl border p-4 flex flex-col h-full",
        "border-slate-800/90 bg-[#111827]/95",
        "shadow-[0_10px_30px_rgba(0,0,0,0.22)]",
      )}
    >
      <div className="flex items-center justify-between gap-3 mb-2">
        <div>
          <h2
            className={cn(
              "text-sm font-semibold text-slate-100",
              "sm:text-[15px]",
            )}
          >
            {t.mapTitle(year)}
          </h2>
          <p className="text-[11px] text-slate-400">
            {metric === "growth"
              ? t.mapSubtitleGrowth
              : t.mapSubtitlePopulation}
          </p>
        </div>

        <span
          className={cn(
            "hidden items-center rounded-full border px-2.5 py-1 shrink-0",
            "border-slate-700/80 bg-[#0B1120]",
            "text-[10px] font-mono text-slate-300",
            "sm:inline-flex",
          )}
        >
          {t.mapNationsCount(records.length)}
        </span>
      </div>

      <div
        ref={containerRef}
        className={cn(
          "relative flex-1 min-h-[300px] overflow-hidden rounded-xl border",
          "border-slate-800/80",
          "bg-[radial-gradient(circle_at_50%_40%,#132036_0%,#0C1424_70%,#0B1120_100%)]",
          "sm:min-h-[350px]",
        )}
      >
        {/* Floating Zoom Controls */}
        <div
          className={cn(
            "absolute left-3 top-3 z-20 flex flex-col gap-1.5 p-1",
            "rounded-xl border border-slate-700/80 bg-[#0F172A]/85",
            "backdrop-blur-md shadow-lg",
          )}
        >
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label={t.zoomIn}
            title={t.zoomIn}
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-lg",
              "text-slate-300 hover:bg-slate-800 hover:text-cyan-300",
              "transition-colors cursor-pointer",
            )}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label={t.zoomOut}
            title={t.zoomOut}
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-lg",
              "text-slate-300 hover:bg-slate-800 hover:text-cyan-300",
              "transition-colors cursor-pointer",
            )}
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <div className="h-px bg-slate-800 mx-1" />
          <button
            type="button"
            onClick={handleResetView}
            aria-label={t.resetZoom}
            title={t.resetZoom}
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-lg",
              "text-slate-300 hover:bg-slate-800 hover:text-cyan-300",
              "transition-colors cursor-pointer",
            )}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* SVG World Map */}
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          className={cn(
            "h-full w-full select-none cursor-default",
            zoom > 1 && (isDragging ? "cursor-grabbing" : "cursor-grab"),
          )}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            handlePointerUp();
            setTooltip(null);
          }}
        >
          <g
            transform={`translate(${pan.x} ${pan.y}) translate(${MAP_WIDTH / 2} ${MAP_HEIGHT / 2}) scale(${zoom}) translate(${-MAP_WIDTH / 2} ${-MAP_HEIGHT / 2})`}
            style={{
              transition: isDragging ? "none" : "transform 220ms ease-out",
            }}
          >
            {worldPaths.map((geo) => {
              const record = resolveRecord(geo.id, geo.name);
              const isInRegion = record
                ? matchesRegionFilter(record.region, region)
                : false;
              const isCompared = record ? compareSet.has(record.iso3) : false;
              const isHighlighted = record
                ? highlightedIso3 === record.iso3
                : false;
              const isHovered = record
                ? tooltip?.record.iso3 === record.iso3
                : false;

              const fill = getFillColor(record, metric, isInRegion);
              let stroke = "#0B1120";
              let strokeWidth = 0.55;

              if (isCompared) {
                stroke = "#22D3EE";
                strokeWidth = 1.4;
              }

              if (isHighlighted || isHovered) {
                stroke = "#F8FAFC";
                strokeWidth = 1.8;
              }

              return (
                <path
                  key={geo.key}
                  d={geo.path}
                  fill={fill}
                  fillOpacity={!record || isInRegion ? 1 : 0.35}
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  className={cn(
                    "transition-[fill,fill-opacity,stroke] duration-300",
                    "ease-out cursor-pointer",
                  )}
                  onMouseEnter={(event) => {
                    if (!record) {
                      return;
                    }
                    updateTooltipPosition(event, record);
                  }}
                  onMouseMove={(event) => {
                    if (!record) {
                      return;
                    }
                    updateTooltipPosition(event, record);
                  }}
                  onMouseLeave={() => setTooltip(null)}
                  onClick={() => {
                    if (!record) {
                      return;
                    }
                    onToggleCountry(record.iso3);
                  }}
                />
              );
            })}
          </g>
        </svg>

        {/* Dark Glassmorphic Hover Tooltip */}
        {tooltip ? (
          <div
            style={{
              left: `${tooltip.x}px`,
              top: `${tooltip.y}px`,
            }}
            className={cn(
              "pointer-events-none absolute z-30 w-[238px] rounded-xl border p-3",
              "border-slate-600/70 bg-slate-900/90 backdrop-blur-md",
              "shadow-[0_14px_38px_rgba(0,0,0,0.58)]",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <CountryFlag
                  src={tooltip.record.flagSvg}
                  name={getLocalizedCountryName(tooltip.record, locale)}
                  iso3={tooltip.record.iso3}
                  className="w-5 h-3.5"
                />
                <span className="text-xs font-semibold text-white truncate">
                  {getLocalizedCountryName(tooltip.record, locale)}
                </span>
              </div>
              <span className="text-[10px] font-mono text-cyan-300 shrink-0">
                {tooltip.record.iso3}
              </span>
            </div>

            <div className="mt-2 space-y-1 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{t.tooltipPopulation}</span>
                <span className="font-medium text-slate-100 tabular-nums">
                  {formatTooltipPopulation(tooltip.record.population, locale)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{t.tooltipAnnualGrowth}</span>
                <span
                  className={cn(
                    "font-medium tabular-nums",
                    growthIsPositive ? "text-emerald-400" : "text-rose-400",
                  )}
                >
                  {formatGrowthRate(tooltip.record.growthRate, 2, true, locale)}
                </span>
              </div>
              <div
                className={cn(
                  "pt-1 border-t border-slate-700/70 flex items-center",
                  "justify-between text-[10px] text-slate-300 gap-2",
                )}
              >
                <span className="shrink-0">
                  {t.tooltipGlobalRank(tooltip.record.globalRank)}
                </span>
                <span className="truncate text-right">
                  {getLocalizedSubregionLabel(
                    tooltip.record.subregion || tooltip.record.region,
                    locale,
                  )}
                </span>
              </div>
            </div>

            <div className="mt-1.5 text-[9.5px] font-medium text-cyan-300/90">
              {compareSet.has(tooltip.record.iso3)
                ? t.tooltipInComparison
                : t.tooltipClickToAdd}
            </div>
          </div>
        ) : null}

        {/* Color Legend Pill */}
        <div
          className={cn(
            "absolute right-3 bottom-3 z-20 rounded-xl border px-3 py-2",
            "border-slate-700/80 bg-[#0F172A]/90 backdrop-blur-md shadow-lg",
          )}
        >
          <div
            className="h-2 w-40 sm:w-44 rounded-full"
            style={{ background: legendGradient }}
          />
          <div
            className={cn(
              "mt-1 flex items-center justify-between",
              "text-[9.5px] font-mono text-slate-400",
            )}
          >
            {metric === "growth" ? (
              <>
                <span>-1.5%</span>
                <span>0.0%</span>
                <span>+3.5%+</span>
              </>
            ) : (
              <>
                <span>{t.legendLow}</span>
                <span>{t.legendMid}</span>
                <span>{t.legendHigh}</span>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

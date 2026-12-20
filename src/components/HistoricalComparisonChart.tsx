"use client";

import {
  Line,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";
import { Plus, Search, X } from "lucide-react";
import React, { useEffect, useMemo, useRef, useState } from "react";

import type {
  MetricMode,
  CountrySummary,
  PopulationDataset,
} from "@/types/population";

import CountryFlag from "@/components/CountryFlag";

import {
  COMPARISON_LINE_COLORS,
  DEFAULT_COMPARE_COUNTRIES,
} from "@/utils/regions";
import {
  formatGrowthRate,
  formatAxisPopulation,
  formatCompactPopulation,
} from "@/utils/formatters";
import { cn } from "@/utils/cn";
import {
  getTranslations,
  getLocalizedCountryName,
  type Locale,
} from "@/lib/i18n/translations";
import { buildComparisonSeries } from "@/utils/analytics";

interface HistoricalComparisonChartProps {
  locale: Locale;
  dataset: PopulationDataset;
  year: number;
  metric: MetricMode;
  compareCountries: string[];
  onAddCountry: (iso3: string) => void;
  onRemoveCountry: (iso3: string) => void;
  onResetDefaultCountries: () => void;
}

interface CustomTooltipPayloadItem {
  dataKey?: string;
  value?: number | null;
  color?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  label?: number | string;
  payload?: CustomTooltipPayloadItem[];
  countryByIso: Map<string, CountrySummary>;
  metric: MetricMode;
  locale: Locale;
}

function ComparisonTooltip({
  active,
  label,
  payload,
  countryByIso,
  metric,
  locale,
}: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const t = getTranslations(locale);
  const sortedItems = [...payload]
    .filter((entry) => entry.value !== null && entry.value !== undefined)
    .sort((a, b) => Number(b.value ?? 0) - Number(a.value ?? 0));

  return (
    <div
      className={cn(
        "min-w-[190px] rounded-xl border p-2.5",
        "border-slate-700/90 bg-slate-900/95 backdrop-blur-md",
        "shadow-[0_12px_32px_rgba(0,0,0,0.5)]",
      )}
    >
      <div
        className={cn(
          "text-[11px] font-mono font-semibold text-cyan-300",
          "border-b border-slate-800 pb-1 mb-1.5",
        )}
      >
        {t.tooltipYear(label ?? "")}
      </div>
      <div className="space-y-1">
        {sortedItems.map((entry) => {
          const iso3 = String(entry.dataKey ?? "");
          const country = countryByIso.get(iso3);
          const displayName = country
            ? getLocalizedCountryName(country, locale)
            : iso3;
          const value = Number(entry.value ?? 0);
          const formatted =
            metric === "growth"
              ? formatGrowthRate(value, 2, false, locale)
              : formatCompactPopulation(value);

          return (
            <div
              key={iso3}
              className="flex items-center justify-between gap-3 text-[11px]"
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: entry.color ?? "#38BDF8" }}
                />
                <span className="text-slate-200 truncate">{displayName}</span>
              </div>
              <span
                className={cn(
                  "font-mono font-medium text-white tabular-nums shrink-0",
                )}
              >
                {formatted}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function isDefaultSoutheastAsiaSet(iso3List: string[]): boolean {
  if (iso3List.length !== DEFAULT_COMPARE_COUNTRIES.length) {
    return false;
  }

  for (const code of DEFAULT_COMPARE_COUNTRIES) {
    if (!iso3List.includes(code)) {
      return false;
    }
  }

  return true;
}

export default function HistoricalComparisonChart({
  locale,
  dataset,
  year,
  metric,
  compareCountries,
  onAddCountry,
  onRemoveCountry,
  onResetDefaultCountries,
}: HistoricalComparisonChartProps) {
  const t = getTranslations(locale);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [search, setSearch] = useState("");
  const pickerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (!pickerRef.current) {
        return;
      }

      if (!pickerRef.current.contains(event.target as Node)) {
        setPickerOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const countryByIso = useMemo(() => {
    const map = new Map<string, CountrySummary>();
    for (const country of dataset.countries) {
      map.set(country.iso3, country);
    }

    return map;
  }, [dataset.countries]);

  const chartData = useMemo(() => {
    return buildComparisonSeries(dataset, compareCountries, metric);
  }, [dataset, compareCountries, metric]);

  const availableOptions = useMemo(() => {
    const selectedSet = new Set(compareCountries);
    const trimmed = search.trim().toLowerCase();

    return dataset.countries
      .filter((country) => {
        if (selectedSet.has(country.iso3)) {
          return false;
        }

        if (!trimmed) {
          return true;
        }

        const thaiName = getLocalizedCountryName(country, "th").toLowerCase();

        return (
          country.name.toLowerCase().includes(trimmed) ||
          thaiName.includes(trimmed) ||
          country.iso3.toLowerCase().includes(trimmed) ||
          country.region.toLowerCase().includes(trimmed)
        );
      })
      .slice(0, 12);
  }, [dataset.countries, compareCountries, search]);

  const isSeaDefault = isDefaultSoutheastAsiaSet(compareCountries);
  const heading = isSeaDefault
    ? t.compareTitleSea(dataset.minYear, dataset.maxYear)
    : t.compareTitleDefault(dataset.minYear, dataset.maxYear);

  const decadeTicks = useMemo(() => {
    const ticks: number[] = [];
    for (let y = 1960; y <= dataset.maxYear; y += 10) {
      ticks.push(y);
    }

    if (ticks[ticks.length - 1] !== dataset.maxYear) {
      ticks.push(dataset.maxYear);
    }

    return ticks;
  }, [dataset.maxYear]);

  return (
    <section
      id="comparison-panel"
      aria-label={t.compareSectionAria}
      className={cn(
        "rounded-2xl border p-4 flex flex-col h-full",
        "border-slate-800/90 bg-[#111827]/95",
        "shadow-[0_10px_30px_rgba(0,0,0,0.22)]",
      )}
    >
      {/* Header + Interactive Chips */}
      <div className="flex flex-wrap items-start justify-between gap-2.5 mb-3">
        <div>
          <h2
            className={cn(
              "text-sm font-semibold text-slate-100",
              "sm:text-[15px]",
            )}
          >
            {heading}
          </h2>
          <p className="text-[11px] text-slate-400">
            {metric === "growth"
              ? t.compareSubtitleGrowth
              : t.compareSubtitlePopulation}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {compareCountries.map((iso3, idx) => {
            const color =
              COMPARISON_LINE_COLORS[idx % COMPARISON_LINE_COLORS.length];
            const meta = countryByIso.get(iso3);
            const displayName = meta
              ? getLocalizedCountryName(meta, locale)
              : iso3;
            return (
              <span
                key={iso3}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border",
                  "border-slate-700/80 bg-[#0B1120]/90",
                  "px-2.5 py-0.5 text-[11px] font-medium text-slate-200",
                )}
              >
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: color }}
                />
                <span>{displayName}</span>
                {compareCountries.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => onRemoveCountry(iso3)}
                    aria-label={t.compareRemoveAria(displayName)}
                    className={cn(
                      "text-slate-500 hover:text-rose-400",
                      "transition-colors cursor-pointer",
                    )}
                  >
                    <X className="h-3 w-3" />
                  </button>
                ) : null}
              </span>
            );
          })}

          {/* Add Country Picker */}
          {compareCountries.length < 8 ? (
            <div ref={pickerRef} className="relative">
              <button
                type="button"
                onClick={() => setPickerOpen((prev) => !prev)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border",
                  "border-dashed border-cyan-500/50 bg-cyan-500/10",
                  "px-2.5 py-0.5 text-[11px] font-medium text-cyan-300",
                  "hover:bg-cyan-500/20 transition-colors cursor-pointer",
                )}
              >
                <Plus className="h-3 w-3" />
                <span>{t.compareAdd}</span>
              </button>

              {pickerOpen ? (
                <div
                  className={cn(
                    "absolute right-0 bottom-full mb-2 w-64 rounded-xl border",
                    "border-slate-700/90 bg-[#0F172A]/98 backdrop-blur-xl",
                    "shadow-[0_14px_40px_rgba(0,0,0,0.55)] overflow-hidden z-40",
                  )}
                >
                  <div
                    className={cn(
                      "flex items-center gap-2 border-b border-slate-800",
                      "px-2.5 py-2",
                    )}
                  >
                    <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <input
                      type="text"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder={t.compareAddPlaceholder}
                      autoFocus
                      className={cn(
                        "w-full bg-transparent text-xs text-slate-100",
                        "placeholder:text-slate-500 focus:outline-none",
                      )}
                    />
                  </div>
                  <ul
                    className={cn(
                      "max-h-52 overflow-y-auto divide-y",
                      "divide-slate-800/70",
                    )}
                  >
                    {availableOptions.map((country) => {
                      const displayName = getLocalizedCountryName(
                        country,
                        locale,
                      );
                      return (
                        <li key={country.iso3}>
                          <button
                            type="button"
                            onClick={() => {
                              onAddCountry(country.iso3);
                              setSearch("");
                              setPickerOpen(false);
                            }}
                            className={cn(
                              "w-full flex items-center justify-between gap-2",
                              "px-2.5 py-1.5 text-left hover:bg-slate-800/80",
                              "transition-colors cursor-pointer",
                            )}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <CountryFlag
                                src={country.flagSvg}
                                name={displayName}
                                iso3={country.iso3}
                                className="w-4 h-3"
                              />
                              <span className="text-[11px] text-slate-200 truncate">
                                {displayName}
                              </span>
                            </div>
                            <span
                              className={cn(
                                "text-[10px] font-mono text-slate-400 shrink-0",
                              )}
                            >
                              {country.iso3}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                    {availableOptions.length === 0 ? (
                      <li
                        className={cn(
                          "px-3 py-3 text-[11px] text-slate-500 text-center",
                        )}
                      >
                        {t.compareAddEmpty}
                      </li>
                    ) : null}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : null}

          {!isSeaDefault ? (
            <button
              type="button"
              onClick={onResetDefaultCountries}
              className={cn(
                "rounded-full border border-slate-700 bg-slate-800/70",
                "px-2 py-0.5 text-[10px] text-slate-300",
                "hover:text-cyan-300 hover:border-cyan-500/40",
                "transition-colors cursor-pointer",
              )}
            >
              {t.compareResetSea}
            </button>
          ) : null}
        </div>
      </div>

      {/* Recharts Line Chart */}
      <div className={cn("h-[235px] w-full", "sm:h-[250px]")}>
        {compareCountries.length === 0 ? (
          <div
            className={cn(
              "h-full flex items-center justify-center rounded-xl border",
              "border-slate-800 bg-[#0B1120]/50 text-xs text-slate-400",
            )}
          >
            {t.compareEmptySelection}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 12, right: 54, bottom: 4, left: 4 }}
            >
              <CartesianGrid
                stroke="#1E293B"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="year"
                ticks={decadeTicks}
                tick={{ fill: "#64748B", fontSize: 10 }}
                axisLine={{ stroke: "#1E293B" }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(value: number) => {
                  if (metric === "growth") {
                    return `${value.toFixed(1)}%`;
                  }

                  return formatAxisPopulation(value);
                }}
                tick={{ fill: "#64748B", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                width={48}
              />
              <Tooltip
                content={
                  <ComparisonTooltip
                    countryByIso={countryByIso}
                    metric={metric}
                    locale={locale}
                  />
                }
              />
              <ReferenceLine
                x={year}
                stroke="#22D3EE"
                strokeDasharray="3 3"
                strokeOpacity={0.75}
              />
              {metric === "growth" ? (
                <ReferenceLine y={0} stroke="#475569" strokeOpacity={0.8} />
              ) : null}

              {compareCountries.map((iso3, idx) => {
                const color =
                  COMPARISON_LINE_COLORS[idx % COMPARISON_LINE_COLORS.length];
                const lastPoint = chartData[chartData.length - 1];
                const lastValue = lastPoint?.[iso3];

                return (
                  <Line
                    key={iso3}
                    type="monotone"
                    dataKey={iso3}
                    stroke={color}
                    strokeWidth={2.2}
                    connectNulls
                    isAnimationActive={false}
                    dot={(dotProps) => {
                      const { cx, cy, payload, index } = dotProps as {
                        cx?: number;
                        cy?: number;
                        payload?: { year?: number };
                        index?: number;
                      };

                      if (cx === undefined || cy === undefined) {
                        return <g key={`${iso3}-empty-${index}`} />;
                      }

                      const pointYear = payload?.year;
                      const isDecadePoint =
                        pointYear !== undefined && pointYear % 10 === 0;
                      const isActiveYear = pointYear === year;
                      const isLastPoint = pointYear === dataset.maxYear;

                      if (!isDecadePoint && !isActiveYear && !isLastPoint) {
                        return <g key={`${iso3}-skip-${index}`} />;
                      }

                      const formattedEnd = () => {
                        if (typeof lastValue === "number") {
                          if (metric === "growth") {
                            return `${lastValue.toFixed(1)}%`;
                          }

                          return formatCompactPopulation(lastValue);
                        }

                        return "";
                      };

                      return (
                        <g key={`${iso3}-dot-${index}`}>
                          <circle
                            cx={cx}
                            cy={cy}
                            r={isActiveYear ? 4.5 : isLastPoint ? 3.5 : 2.6}
                            fill={color}
                            stroke="#0B1120"
                            strokeWidth={isActiveYear ? 1.8 : 1}
                          />
                          {isLastPoint && formattedEnd ? (
                            <text
                              x={cx + 8}
                              y={cy + 3}
                              fill={color}
                              fontSize={10}
                              fontWeight={600}
                              fontFamily="var(--font-jetbrains-mono), monospace"
                            >
                              {formattedEnd()}
                            </text>
                          ) : null}
                        </g>
                      );
                    }}
                    activeDot={{
                      r: 5,
                      fill: color,
                      stroke: "#F8FAFC",
                      strokeWidth: 1.5,
                    }}
                  />
                );
              })}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}

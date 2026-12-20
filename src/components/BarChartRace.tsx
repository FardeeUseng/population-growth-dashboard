"use client";

import React, { useMemo } from "react";
import { ArrowDown, ArrowUp, Minus } from "lucide-react";

import type {
  MetricMode,
  RegionFilter,
  CountryYearRecord,
} from "@/types/population";

import CountryFlag from "@/components/CountryFlag";

import {
  getTranslations,
  getLocalizedCountryName,
  getLocalizedRegionHeadingLabel,
  type Locale,
} from "@/lib/i18n/translations";
import { cn } from "@/utils/cn";
import { getTopTenRecords } from "@/utils/analytics";
import { getBarColorForRank } from "@/utils/regions";
import { formatGrowthRate, formatMillionsShort } from "@/utils/formatters";

interface BarChartRaceProps {
  locale: Locale;
  year: number;
  currentRecords: CountryYearRecord[];
  previousRecords: CountryYearRecord[];
  region: RegionFilter;
  metric: MetricMode;
  compareCountries: string[];
  highlightedIso3: string | null;
  onToggleCountry: (iso3: string) => void;
}

const ROW_HEIGHT = 38;

export default function BarChartRace({
  year,
  region,
  metric,
  locale,
  currentRecords,
  previousRecords,
  compareCountries,
  highlightedIso3,
  onToggleCountry,
}: BarChartRaceProps) {
  const t = getTranslations(locale);
  const topCurrent = useMemo(() => {
    return getTopTenRecords(currentRecords, region, metric);
  }, [currentRecords, region, metric]);

  const previousRankMap = useMemo(() => {
    const prevTop = getTopTenRecords(previousRecords, region, metric);
    const ranks = new Map<string, number>();

    for (let i = 0; i < prevTop.length; i += 1) {
      ranks.set(prevTop[i].iso3, i + 1);
    }

    if (metric === "population" && region === "all") {
      for (const row of currentRecords) {
        if (row.previousRank !== null && !ranks.has(row.iso3)) {
          ranks.set(row.iso3, row.previousRank);
        }
      }
    }

    return ranks;
  }, [previousRecords, currentRecords, region, metric]);

  const compareSet = useMemo(() => {
    return new Set(compareCountries);
  }, [compareCountries]);

  const maxValue = useMemo(() => {
    if (topCurrent.length === 0) {
      return 1;
    }

    if (metric === "growth") {
      let highest = 0.5;
      for (const item of topCurrent) {
        const val = Math.abs(item.growthRate ?? 0);
        if (val > highest) {
          highest = val;
        }
      }

      return highest;
    }

    return Math.max(1, topCurrent[0].population);
  }, [topCurrent, metric]);

  const regionPrefix =
    region === "all"
      ? ""
      : `${getLocalizedRegionHeadingLabel(region, locale)} `;
  const titleText =
    metric === "growth"
      ? t.raceTitleGrowth(regionPrefix)
      : t.raceTitlePopulation(regionPrefix);

  return (
    <section
      id="bar-chart-race"
      aria-label={t.raceSectionAria}
      className={cn(
        "rounded-2xl border p-4 flex flex-col h-full",
        "border-slate-800/90 bg-[#111827]/95",
        "shadow-[0_10px_30px_rgba(0,0,0,0.22)]",
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="min-w-0">
          <h2
            className={cn(
              "text-sm font-semibold text-slate-100 truncate",
              "sm:text-[15px]",
            )}
          >
            {titleText}
          </h2>
          <p className="text-[11px] text-slate-400">{t.raceSubtitle(year)}</p>
        </div>

        <span
          className={cn(
            "inline-flex items-center rounded-lg border px-2 py-0.5 shrink-0",
            "border-cyan-500/30 bg-cyan-500/10 text-cyan-300",
            "text-[11px] font-mono font-semibold tabular-nums",
          )}
        >
          {year}
        </span>
      </div>

      {topCurrent.length === 0 ? (
        <div
          className={cn(
            "flex-1 flex items-center justify-center min-h-[300px]",
            "rounded-xl border border-slate-800 bg-[#0B1120]/60",
            "text-xs text-slate-400",
          )}
        >
          {t.raceEmpty}
        </div>
      ) : (
        <div
          className="relative flex-1 min-h-[350px]"
          style={{
            height: `${Math.max(topCurrent.length, 10) * ROW_HEIGHT}px`,
          }}
        >
          {topCurrent.map((record, index) => {
            const rank = index + 1;
            const prevRank = previousRankMap.get(record.iso3) ?? null;
            const isHighlighted = highlightedIso3 === record.iso3;
            const isCompared = compareSet.has(record.iso3);
            const displayName = getLocalizedCountryName(record, locale);

            let rankDelta = 0;
            if (prevRank !== null) {
              rankDelta = prevRank - rank;
            }

            const rawValue =
              metric === "growth"
                ? Math.max(0, record.growthRate ?? 0)
                : record.population;
            const widthPct = Math.max(
              6,
              Math.min(100, (rawValue / maxValue) * 100),
            );
            const barBackground = getBarColorForRank(index, isHighlighted);

            const formattedValue =
              metric === "growth"
                ? formatGrowthRate(record.growthRate, 2, false, locale)
                : formatMillionsShort(record.population);

            return (
              <button
                key={record.iso3}
                type="button"
                onClick={() => onToggleCountry(record.iso3)}
                style={{
                  transform: `translateY(${index * ROW_HEIGHT}px)`,
                  height: `${ROW_HEIGHT - 4}px`,
                }}
                className={cn(
                  "absolute inset-x-0 flex items-center gap-2 rounded-lg px-2 text-left",
                  "transition-all duration-300 ease-out cursor-pointer group",
                  isHighlighted && "bg-cyan-500/15 ring-1 ring-cyan-400/50",
                  !isHighlighted &&
                    isCompared &&
                    "bg-slate-800/70 ring-1 ring-cyan-500/25",
                  !isHighlighted && !isCompared && "hover:bg-slate-800/55",
                )}
              >
                {/* Rank Number */}
                <span
                  className={cn(
                    "w-4 shrink-0 text-[11px] font-mono text-slate-400",
                    "text-right tabular-nums",
                  )}
                >
                  {rank}
                </span>

                {/* Flag + Name + Rank Arrow */}
                <div
                  className={cn(
                    "flex items-center gap-1.5 w-[132px] shrink-0 min-w-0",
                    "sm:w-[150px]",
                  )}
                >
                  <CountryFlag
                    src={record.flagSvg}
                    name={displayName}
                    iso3={record.iso3}
                    className="w-4 h-3"
                  />
                  <span
                    className={cn(
                      "text-[11px] font-medium text-slate-100 truncate flex-1",
                      "sm:text-xs",
                    )}
                  >
                    {displayName}
                  </span>

                  <span
                    className="shrink-0 flex items-center justify-center w-3.5"
                    title={
                      rankDelta > 0
                        ? t.rankUp(rankDelta)
                        : rankDelta < 0
                          ? t.rankDown(Math.abs(rankDelta))
                          : t.rankSame
                    }
                  >
                    {rankDelta > 0 ? (
                      <ArrowUp
                        className="h-3 w-3 text-emerald-400"
                        strokeWidth={2.5}
                      />
                    ) : rankDelta < 0 ? (
                      <ArrowDown
                        className="h-3 w-3 text-rose-400"
                        strokeWidth={2.5}
                      />
                    ) : (
                      <Minus className="h-2.5 w-2.5 text-slate-600" />
                    )}
                  </span>
                </div>

                {/* Animated Progress Bar */}
                <div
                  className={cn(
                    "flex-1 h-[18px] rounded-[4px] bg-slate-800/60",
                    "overflow-hidden",
                  )}
                >
                  <div
                    className={cn(
                      "h-full rounded-[4px] shadow-inner",
                      "transition-[width] duration-300 ease-out",
                    )}
                    style={{
                      width: `${widthPct}%`,
                      background: barBackground,
                    }}
                  />
                </div>

                {/* Value */}
                <span
                  className={cn(
                    "w-[56px] shrink-0 text-right text-[11.5px] font-semibold",
                    "text-slate-100 tabular-nums tracking-tight",
                    "sm:w-[64px]",
                  )}
                >
                  {formattedValue}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

"use client";

import React from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, YAxis } from "recharts";

import type { DashboardKpis, RegionFilter } from "@/types/population";

import CountryFlag from "@/components/CountryFlag";

import {
  formatGrowthRate,
  formatSignedDelta,
  formatHeroPopulation,
  formatMillionsShort,
} from "@/utils/formatters";
import {
  getTranslations,
  getLocalizedCountryName,
  getLocalizedSubregionLabel,
  getLocalizedRegionHeadingLabel,
  type Locale,
} from "@/lib/i18n/translations";
import { cn } from "@/utils/cn";

interface KpiCardsProps {
  locale: Locale;
  kpis: DashboardKpis;
  year: number;
  region: RegionFilter;
}

export default function KpiCards({
  locale,
  kpis,
  year,
  region,
}: KpiCardsProps) {
  const t = getTranslations(locale);
  const regionLabel = getLocalizedRegionHeadingLabel(region, locale);
  const popDeltaIsNegative = (kpis.populationDelta ?? 0) < 0;
  const avgGrowthIsNegative = (kpis.avgGrowthRate ?? 0) < 0;
  const mostPopDeltaIsNegative = (kpis.mostPopulatedDelta ?? 0) < 0;

  let peakCaption = t.kpiPeakCaptionFallback;
  if (
    kpis.peakGrowthRate !== null &&
    kpis.peakGrowthYear !== null &&
    kpis.avgGrowthRate !== null
  ) {
    const relation = kpis.avgGrowthRate < kpis.peakGrowthRate ? "down" : "peak";
    const scopeLabel =
      region === "all" ? (locale === "th" ? "ทั่วโลก" : "Global") : regionLabel;
    peakCaption = t.kpiPeakCaption(
      scopeLabel,
      relation,
      kpis.peakGrowthRate.toFixed(1),
      kpis.peakGrowthYear,
    );
  }

  const yoySuffix = locale === "th" ? "ต่อปี" : "YoY";
  const mostPopulatedName = kpis.mostPopulated
    ? getLocalizedCountryName(kpis.mostPopulated, locale)
    : "";
  const fastestGrowingName = kpis.fastestGrowing
    ? getLocalizedCountryName(kpis.fastestGrowing, locale)
    : "";

  return (
    <section
      aria-label={t.kpiSectionAria}
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5"
    >
      {/* Card 1: Total Population + Sparkline */}
      <article
        className={cn(
          "rounded-2xl border p-4 flex items-end justify-between gap-3",
          "border-slate-800/90 bg-[#111827]/95",
          "hover:border-slate-700/90 transition-colors",
        )}
      >
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-slate-400">
            {t.kpiTotalTitle(regionLabel, year)}
          </p>
          <p
            className={cn(
              "mt-1.5 text-2xl font-bold tracking-tight text-white",
              "tabular-nums leading-none",
              "sm:text-[26px]",
            )}
          >
            {formatHeroPopulation(kpis.totalPopulation, locale)}
          </p>
          <p
            className={cn(
              "mt-2 text-[11px] font-medium tabular-nums",
              popDeltaIsNegative && "text-rose-400",
              !popDeltaIsNegative && "text-emerald-400",
            )}
          >
            {kpis.yoyGrowthPct !== null
              ? `${formatGrowthRate(kpis.yoyGrowthPct, 2, false, locale)} (${formatSignedDelta(kpis.populationDelta)} ${yoySuffix})`
              : t.kpiCountriesTracked(kpis.countryCount)}
          </p>
        </div>

        <div className="h-12 w-24 shrink-0">
          {kpis.sparklineData.length > 1 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={kpis.sparklineData}
                margin={{ top: 4, right: 2, bottom: 2, left: 2 }}
              >
                <defs>
                  <linearGradient id="kpiSparkFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.42} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <YAxis hide domain={["dataMin", "dataMax"]} />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#34D399"
                  strokeWidth={2}
                  fill="url(#kpiSparkFill)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : null}
        </div>
      </article>

      {/* Card 2: Avg Annual Growth Rate */}
      <article
        className={cn(
          "rounded-2xl border p-4 flex items-center justify-between gap-3",
          "border-slate-800/90 bg-[#111827]/95",
          "hover:border-slate-700/90 transition-colors",
        )}
      >
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-slate-400">
            {t.kpiAvgGrowthTitle}
          </p>
          <p
            className={cn(
              "mt-1.5 text-2xl font-bold tracking-tight text-white",
              "tabular-nums leading-none",
              "sm:text-[26px]",
            )}
          >
            {formatGrowthRate(kpis.avgGrowthRate, 2, true, locale)}
          </p>
          <p className="mt-2 text-[11px] text-slate-400 truncate">
            {peakCaption}
          </p>
        </div>

        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center",
            "rounded-full border",
            avgGrowthIsNegative &&
              "bg-rose-500/12 border-rose-500/30 text-rose-400",
            !avgGrowthIsNegative &&
              "bg-emerald-500/12 border-emerald-500/30 text-emerald-400",
          )}
        >
          {avgGrowthIsNegative ? (
            <TrendingDown className="h-5 w-5" />
          ) : (
            <TrendingUp className="h-5 w-5" />
          )}
        </div>
      </article>

      {/* Card 3: Most Populated Country */}
      <article
        className={cn(
          "rounded-2xl border p-4 flex items-center justify-between gap-3",
          "border-slate-800/90 bg-[#111827]/95",
          "hover:border-slate-700/90 transition-colors",
        )}
      >
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-slate-400">
            {t.kpiMostPopulatedTitle}
          </p>
          {kpis.mostPopulated ? (
            <>
              <div className="mt-2 flex items-center gap-2 min-w-0">
                <CountryFlag
                  src={kpis.mostPopulated.flagSvg}
                  name={mostPopulatedName}
                  iso3={kpis.mostPopulated.iso3}
                  className="w-6 h-4"
                />
                <span className="text-lg font-bold text-white truncate">
                  {mostPopulatedName}
                </span>
              </div>
              <p
                className={cn(
                  "mt-1.5 text-[11px] font-medium tabular-nums",
                  mostPopDeltaIsNegative && "text-rose-400",
                  !mostPopDeltaIsNegative && "text-emerald-400",
                )}
              >
                {kpis.mostPopulatedDelta !== null
                  ? `${formatSignedDelta(kpis.mostPopulatedDelta)} ${yoySuffix}`
                  : getLocalizedSubregionLabel(
                      kpis.mostPopulated.subregion,
                      locale,
                    )}
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm text-slate-500">{t.noData}</p>
          )}
        </div>

        <div className="text-right shrink-0">
          <p
            className={cn(
              "text-lg font-bold tabular-nums tracking-tight text-white",
              "sm:text-xl",
            )}
          >
            {kpis.mostPopulated
              ? formatMillionsShort(kpis.mostPopulated.population)
              : "—"}
          </p>
        </div>
      </article>

      {/* Card 4: Fastest Annual Growth */}
      <article
        className={cn(
          "rounded-2xl border p-4 flex items-center justify-between gap-3",
          "border-slate-800/90 bg-[#111827]/95",
          "hover:border-slate-700/90 transition-colors",
        )}
      >
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-slate-400">
            {t.kpiFastestGrowthTitle}
          </p>
          {kpis.fastestGrowing ? (
            <>
              <div className="mt-2 flex items-center gap-2 min-w-0">
                <CountryFlag
                  src={kpis.fastestGrowing.flagSvg}
                  name={fastestGrowingName}
                  iso3={kpis.fastestGrowing.iso3}
                  className="w-6 h-4"
                />
                <span className="text-lg font-bold text-white truncate">
                  {fastestGrowingName}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400 truncate">
                {getLocalizedSubregionLabel(
                  kpis.fastestGrowing.subregion || kpis.fastestGrowing.region,
                  locale,
                )}
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm text-slate-500">{t.noData}</p>
          )}
        </div>

        <div className="text-right shrink-0">
          <p
            className={cn(
              "text-base font-bold tabular-nums tracking-tight",
              "text-emerald-400",
              "sm:text-lg",
            )}
          >
            {kpis.fastestGrowing
              ? formatGrowthRate(
                  kpis.fastestGrowing.growthRate,
                  2,
                  true,
                  locale,
                )
              : "—"}
          </p>
        </div>
      </article>
    </section>
  );
}

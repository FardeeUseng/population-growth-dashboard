"use client";

import React, { useMemo } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import type { CountryYearRecord } from "@/types/population";

import {
  getTranslations,
  getLocalizedContinentLabel,
  getLocalizedSubregionLabel,
  type Locale,
} from "@/lib/i18n/translations";
import {
  computeRegionalShares,
  computeSubregionGrowth,
} from "@/utils/analytics";
import { cn } from "@/utils/cn";
import { formatCompactPopulation, formatGrowthRate } from "@/utils/formatters";

interface RegionalDistributionPanelProps {
  locale: Locale;
  year: number;
  records: CountryYearRecord[];
}

interface DonutTooltipPayloadItem {
  payload?: {
    label: string;
    population: number;
    sharePct: number;
    color: string;
  };
}

function DonutTooltip({
  active,
  payload,
  locale,
}: {
  active?: boolean;
  payload?: DonutTooltipPayloadItem[];
  locale: Locale;
}) {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) {
    return null;
  }

  const item = payload[0].payload;

  return (
    <div
      className={cn(
        "rounded-lg border border-slate-700 bg-slate-900/95",
        "px-2.5 py-1.5 shadow-lg text-[11px]",
      )}
    >
      <div className="flex items-center gap-1.5 font-semibold text-white">
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: item.color }}
        />
        <span>{getLocalizedContinentLabel(item.label, locale)}</span>
      </div>
      <div className="mt-0.5 font-mono text-slate-300 tabular-nums">
        {formatCompactPopulation(item.population)} ({item.sharePct.toFixed(1)}%)
      </div>
    </div>
  );
}

export default function RegionalDistributionPanel({
  locale,
  year,
  records,
}: RegionalDistributionPanelProps) {
  const t = getTranslations(locale);
  const shares = useMemo(() => computeRegionalShares(records), [records]);
  const subregionGrowth = useMemo(() => {
    return computeSubregionGrowth(records);
  }, [records]);

  const maxAbsGrowth = useMemo(() => {
    let highest = 1;
    for (const item of subregionGrowth) {
      const abs = Math.abs(item.growthRate);
      if (abs > highest) {
        highest = abs;
      }
    }

    return highest;
  }, [subregionGrowth]);

  const totalPopulation = useMemo(() => {
    let sum = 0;
    for (const item of shares) {
      sum += item.population;
    }

    return sum;
  }, [shares]);

  return (
    <section
      aria-label={t.regionalSectionAria}
      className={cn(
        "rounded-2xl border p-4 flex flex-col h-full",
        "border-slate-800/90 bg-[#111827]/95 shadow-[0_10px_30px_rgba(0,0,0,0.22)]",
      )}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h2
            className={cn(
              "text-sm font-semibold text-slate-100",
              "sm:text-[15px]",
            )}
          >
            {t.regionalTitle}
          </h2>
          <p className="text-[11px] text-slate-400">
            {t.regionalSubtitle(year)}
          </p>
        </div>
      </div>

      <div
        className={cn(
          "grid grid-cols-1 gap-4 flex-1 items-center",
          "sm:grid-cols-12",
        )}
      >
        {/* Left: Donut Chart */}
        <div className={cn("flex flex-col items-center", "sm:col-span-5")}>
          <p className="text-[11px] font-medium text-slate-400 self-start mb-1">
            {t.regionalDonutTitle}
          </p>

          <div className="relative h-[156px] w-full max-w-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={shares}
                  dataKey="population"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={44}
                  outerRadius={68}
                  paddingAngle={2}
                  stroke="#0B1120"
                  strokeWidth={1.5}
                  isAnimationActive={false}
                >
                  {shares.map((entry) => (
                    <Cell key={entry.region} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<DonutTooltip locale={locale} />} />
              </PieChart>
            </ResponsiveContainer>

            <div
              className={cn(
                "pointer-events-none absolute inset-0",
                "flex flex-col items-center justify-center",
              )}
            >
              <span className="text-[10px] font-mono text-slate-400">
                {year}
              </span>
              <span className="text-xs font-bold font-mono text-white tabular-nums">
                {formatCompactPopulation(totalPopulation)}
              </span>
            </div>
          </div>

          <div
            className={cn(
              "mt-1.5 w-full grid grid-cols-2 gap-x-3 gap-y-1",
              "text-[10.5px]",
            )}
          >
            {shares.map((entry) => {
              const displayPct =
                entry.sharePct < 1 ? "<1%" : `${Math.round(entry.sharePct)}%`;
              return (
                <div
                  key={entry.region}
                  className="flex items-center justify-between gap-1"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span className="text-slate-300 truncate">
                      {getLocalizedContinentLabel(entry.label, locale)}
                    </span>
                  </div>
                  <span className="font-mono text-slate-200 tabular-nums shrink-0">
                    {displayPct}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Sub-region Growth Horizontal Bars */}
        <div
          className={cn(
            "h-full flex flex-col justify-center",
            "sm:col-span-7 sm:border-l sm:border-slate-800/90 sm:pl-4 ",
          )}
        >
          <p className="text-[11px] font-medium text-slate-400 mb-2.5">
            {t.regionalGrowthTitle}
          </p>

          <div className="space-y-2.5">
            {subregionGrowth.map((item) => {
              const isNegative = item.growthRate < 0;
              const widthPct = Math.max(
                4,
                Math.min(100, (Math.abs(item.growthRate) / maxAbsGrowth) * 100),
              );

              return (
                <div
                  key={item.key}
                  className={cn(
                    "grid grid-cols-[124px_1fr_48px] items-center gap-2",
                    "text-[11px]",
                  )}
                >
                  <span className="text-slate-300 truncate text-right">
                    {getLocalizedSubregionLabel(item.label, locale)}
                  </span>

                  <div
                    className={cn(
                      "h-2.5 rounded-full bg-slate-800/80 overflow-hidden",
                    )}
                  >
                    <div
                      className={cn(
                        "h-full rounded-full transition-[width]",
                        "duration-300 ease-out",
                      )}
                      style={{
                        width: `${widthPct}%`,
                        background: isNegative
                          ? "linear-gradient(90deg, #F43F5E 0%, #FB7185 100%)"
                          : "linear-gradient(90deg, #06B6D4 0%, #34D399 100%)",
                      }}
                    />
                  </div>

                  <span
                    className={cn(
                      "font-mono font-medium text-right tabular-nums",
                      isNegative && "text-rose-400",
                      !isNegative && "text-emerald-400",
                    )}
                  >
                    {formatGrowthRate(item.growthRate, 1, false, locale)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

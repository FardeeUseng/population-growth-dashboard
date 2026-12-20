"use client";

import React from "react";
import { ChevronDown, Pause, Play, RotateCcw } from "lucide-react";

import {
  PLAYBACK_SPEEDS,
  type MetricMode,
  type PlaybackSpeed,
} from "@/types/population";

import { cn } from "@/utils/cn";
import { getTranslations, type Locale } from "@/lib/i18n/translations";

interface TimelineControlBarProps {
  locale: Locale;
  minYear: number;
  maxYear: number;
  year: number;
  onYearChange: (year: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  speed: PlaybackSpeed;
  onCycleSpeed: () => void;
  onReset: () => void;
  metric: MetricMode;
  onMetricChange: (metric: MetricMode) => void;
}

function buildTickYears(minYear: number, maxYear: number): number[] {
  const ticks: number[] = [];
  const firstTick = Math.ceil(minYear / 5) * 5;

  for (let y = firstTick; y <= maxYear; y += 5) {
    ticks.push(y);
  }

  if (ticks[0] !== minYear) {
    ticks.unshift(minYear);
  }

  if (ticks[ticks.length - 1] !== maxYear) {
    ticks.push(maxYear);
  }

  return ticks;
}

export default function TimelineControlBar({
  year,
  speed,
  metric,
  locale,
  minYear,
  maxYear,
  isPlaying,
  onReset,
  onYearChange,
  onTogglePlay,
  onCycleSpeed,
  onMetricChange,
}: TimelineControlBarProps) {
  const t = getTranslations(locale);
  const rangeSpan = Math.max(1, maxYear - minYear);
  const progressPct = ((year - minYear) / rangeSpan) * 100;
  const ticks = buildTickYears(minYear, maxYear);

  function handleJumpToSection(sectionId: string) {
    const el = document.getElementById(sectionId);
    if (!el) {
      return;
    }

    el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function handleSliderChange(event: React.ChangeEvent<HTMLInputElement>) {
    const nextYear = Number.parseInt(event.target.value, 10);
    if (!Number.isFinite(nextYear)) {
      return;
    }

    onYearChange(nextYear);
  }

  const sliderBackground = `linear-gradient(90deg, #22D3EE 0%, #06B6D4 ${progressPct}%, #1E293B ${progressPct}%, #1E293B 100%)`;

  return (
    <section
      aria-label={t.timelineAria}
      className={cn(
        "rounded-2xl border px-4 pt-4 pb-3",
        "border-slate-800/90 bg-[#111827]/95 shadow-[0_8px_24px_rgba(0,0,0,0.22)]",
      )}
    >
      {/* Interactive Year Slider */}
      <div className="relative">
        <input
          type="range"
          min={minYear}
          max={maxYear}
          step={1}
          value={year}
          onChange={handleSliderChange}
          aria-label={t.sliderAria}
          className="timeline-slider"
          style={{ background: sliderBackground }}
        />

        {/* Tick labels */}
        <div className="relative mt-2 h-4 hidden sm:block">
          {ticks.map((tick) => {
            const leftPct = ((tick - minYear) / rangeSpan) * 100;
            const isSelected = tick === year;

            return (
              <button
                key={tick}
                type="button"
                onClick={() => {
                  onYearChange(tick);
                }}
                style={{ left: `${leftPct}%` }}
                className={cn(
                  "absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full",
                  "text-[10px] font-mono tabular-nums transition-colors cursor-pointer",
                  isSelected && "text-cyan-300 font-semibold",
                  !isSelected && "text-slate-500 hover:text-slate-300",
                )}
              >
                {tick}
              </button>
            );
          })}
        </div>
      </div>

      {/* Controls row */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Left playback buttons & big year readout */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onTogglePlay}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs",
              "font-bold tracking-wide text-slate-950 bg-cyan-400 hover:bg-cyan-300",
              "shadow-[0_0_20px_rgba(34,211,238,0.38)] transition-all cursor-pointer active:scale-95",
            )}
          >
            {isPlaying ? (
              <Pause className="h-3.5 w-3.5 fill-slate-950" />
            ) : (
              <Play className="h-3.5 w-3.5 fill-slate-950" />
            )}
            <span>{isPlaying ? t.pause : t.play}</span>
          </button>

          <button
            type="button"
            onClick={onCycleSpeed}
            title={t.speedTitle(PLAYBACK_SPEEDS.join("x, "))}
            className={cn(
              "inline-flex items-center justify-center border px-2.5 py-1.5 text-xs",
              "rounded-lg border-slate-700/80 text-slate-200 font-mono font-semibold",
              "bg-[#0B1120] hover:border-cyan-500/60 hover:text-cyan-300",
              "transition-colors cursor-pointer min-w-[46px]",
            )}
          >
            {speed}x
          </button>

          <button
            type="button"
            onClick={onReset}
            title={t.resetTimelineTitle}
            aria-label={t.resetTimelineTitle}
            className={cn(
              "inline-flex h-8 w-8 items-center justify-center border",
              "rounded-lg border-slate-700/80 bg-[#0B1120] text-slate-300",
              "hover:border-cyan-500/60 hover:text-cyan-300 transition-colors cursor-pointer",
            )}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <div className="ml-1.5 flex items-baseline gap-2">
            <span
              className={cn(
                "text-xl font-bold font-mono tabular-nums tracking-tight text-white",
                "sm:text-2xl",
              )}
            >
              {year}
            </span>
            <span className="text-[11px] text-slate-500 sm:hidden">
              ({minYear}–{maxYear})
            </span>
          </div>
        </div>

        {/* Right quick view jump links + metric switcher */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="hidden lg:flex items-center gap-2 text-[11px] text-slate-400">
            <span className="text-slate-500">{t.viewLabel}</span>
            <div
              className={cn(
                "inline-flex items-center gap-2 px-2.5 py-1",
                "rounded-lg border border-slate-800 bg-[#0B1120]/80",
              )}
            >
              <button
                type="button"
                onClick={() => {
                  handleJumpToSection("bar-chart-race");
                }}
                className={cn(
                  "text-slate-200 hover:text-cyan-300",
                  "transition-colors cursor-pointer",
                )}
              >
                {t.viewBarRace}
              </button>
              <span className="text-slate-700">•</span>
              <button
                type="button"
                onClick={() => {
                  handleJumpToSection("world-map-panel");
                }}
                className={cn(
                  "text-slate-300 hover:text-cyan-300",
                  "transition-colors cursor-pointer",
                )}
              >
                {t.viewWorldMap}
              </button>
              <span className="text-slate-700">•</span>
              <button
                type="button"
                onClick={() => {
                  handleJumpToSection("comparison-panel");
                }}
                className={cn(
                  "text-slate-300 hover:text-cyan-300",
                  "transition-colors cursor-pointer",
                )}
              >
                {t.viewComparison}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400">{t.metricLabel}</span>
            <div className="relative">
              <select
                value={metric}
                onChange={(event) => {
                  const next = event.target.value as MetricMode;
                  onMetricChange(next);
                }}
                aria-label={t.metricAria}
                className={cn(
                  "appearance-none pl-3 pr-8 py-1.5 text-xs border",
                  "rounded-lg border-slate-700/90 bg-[#0B1120] font-medium text-slate-100",
                  "hover:border-cyan-500/60 focus:border-cyan-400 focus:outline-none cursor-pointer",
                )}
              >
                <option value="population">{t.metricPopulation}</option>
                <option value="growth">{t.metricGrowth}</option>
              </select>
              <ChevronDown
                className={cn(
                  "pointer-events-none absolute text-slate-400",
                  "right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5",
                )}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

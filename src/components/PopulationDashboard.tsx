"use client";

import React, {
  useRef,
  useMemo,
  useState,
  useEffect,
  useCallback,
} from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, RotateCw } from "lucide-react";

import {
  PLAYBACK_SPEEDS,
  type MetricMode,
  type RegionFilter,
  type PlaybackSpeed,
  type PopulationDataset,
} from "@/types/population";

import KpiCards from "@/components/KpiCards";
import TopNavbar from "@/components/TopNavbar";
import BarChartRace from "@/components/BarChartRace";
import DashboardSkeleton from "@/components/DashboardSkeleton";
import ChoroplethWorldMap from "@/components/ChoroplethWorldMap";
import TimelineControlBar from "@/components/TimelineControlBar";
import HistoricalComparisonChart from "@/components/HistoricalComparisonChart";
import RegionalDistributionPanel from "@/components/RegionalDistributionPanel";

import {
  normalizeRegionFilter,
  DEFAULT_COMPARE_COUNTRIES,
} from "@/utils/regions";
import {
  getTranslations,
  normalizeLocale,
  type Locale,
} from "@/lib/i18n/translations";
import { cn } from "@/utils/cn";
import { computeDashboardKpis } from "@/utils/analytics";
import { formatUpdatedTimestamp } from "@/utils/formatters";

function parseInitialMetric(raw: string | null): MetricMode {
  if (raw === "growth") {
    return "growth";
  }

  return "population";
}

function parseInitialCompare(raw: string | null): string[] {
  if (!raw) {
    return [...DEFAULT_COMPARE_COUNTRIES];
  }

  const parsed = raw
    .split(",")
    .map((code) => code.trim().toUpperCase())
    .filter((code) => code.length === 3);

  if (parsed.length === 0) {
    return [...DEFAULT_COMPARE_COUNTRIES];
  }

  return Array.from(new Set(parsed)).slice(0, 8);
}

function getTickIntervalMs(speed: PlaybackSpeed): number {
  if (speed === 4) {
    return 140;
  }
  if (speed === 2) {
    return 320;
  }
  return 650;
}

const LOCALE_STORAGE_KEY = "population-labs-locale";

export default function PopulationDashboard() {
  const searchParams = useSearchParams();

  const [dataset, setDataset] = useState<PopulationDataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [locale, setLocale] = useState<Locale>(() =>
    normalizeLocale(searchParams.get("lang")),
  );

  const t = getTranslations(locale);

  // Restore saved locale on client when URL has no explicit ?lang= param
  useEffect(() => {
    if (searchParams.get("lang")) {
      return;
    }
    try {
      const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (saved === "th" || saved === "en") {
        setLocale(saved);
      }
    } catch {
      // localStorage may be unavailable in restricted contexts
    }
  }, [searchParams]);

  useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }
    document.documentElement.lang = locale;
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // ignore storage errors
    }
  }, [locale]);

  const [year, setYear] = useState<number>(() => {
    const param = searchParams.get("year");
    const parsed = param ? Number.parseInt(param, 10) : Number.NaN;
    if (Number.isFinite(parsed) && parsed >= 1960 && parsed <= 2024) {
      return parsed;
    }
    return 2024;
  });

  const [region, setRegion] = useState<RegionFilter>(() =>
    normalizeRegionFilter(searchParams.get("region")),
  );

  const [metric, setMetric] = useState<MetricMode>(() =>
    parseInitialMetric(searchParams.get("metric")),
  );

  const [compareCountries, setCompareCountries] = useState<string[]>(() =>
    parseInitialCompare(searchParams.get("compare")),
  );

  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(2);
  const [highlightedIso3, setHighlightedIso3] = useState<string | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);
  const highlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadDataset = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/population");
      if (!response.ok) {
        throw new Error(`API returned HTTP ${response.status}`);
      }

      const payload = (await response.json()) as PopulationDataset;
      setDataset(payload);

      setYear((prev) => {
        if (prev < payload.minYear || prev > payload.maxYear) {
          return payload.maxYear;
        }

        return prev;
      });
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }

      setError("Unable to load population data right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDataset();
  }, [loadDataset]);

  // Sync URL query params cleanly without forcing Next router navigations
  useEffect(() => {
    if (isPlaying || typeof window === "undefined") {
      return;
    }

    const params = new URLSearchParams();
    params.set("year", String(year));
    params.set("region", region);
    params.set("metric", metric);
    params.set("compare", compareCountries.join(","));
    params.set("lang", locale);

    const nextUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, "", nextUrl);
  }, [year, region, metric, compareCountries, locale, isPlaying]);

  // Playback loop for animated timeline
  useEffect(() => {
    if (!isPlaying || !dataset) {
      return;
    }

    const intervalMs = getTickIntervalMs(speed);
    const timer = setInterval(() => {
      setYear((prev) => {
        if (prev >= dataset.maxYear) {
          setIsPlaying(false);

          return dataset.maxYear;
        }

        return prev + 1;
      });
    }, intervalMs);

    return () => {
      clearInterval(timer);
    };
  }, [isPlaying, speed, dataset]);

  // Space bar toggles play/pause when not typing in inputs
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.code !== "Space") {
        return;
      }

      const target = event.target as HTMLElement | null;
      const tagName = target?.tagName?.toLowerCase();

      if (
        tagName === "input" ||
        tagName === "select" ||
        tagName === "textarea" ||
        tagName === "button"
      ) {
        return;
      }

      event.preventDefault();
      handleTogglePlay();
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  });

  function flashHighlight(iso3: string) {
    setHighlightedIso3(iso3);
    if (highlightTimerRef.current) {
      clearTimeout(highlightTimerRef.current);
    }

    highlightTimerRef.current = setTimeout(() => {
      setHighlightedIso3(null);
    }, 2200);
  }

  function handleTogglePlay() {
    if (!dataset) {
      return;
    }

    if (!isPlaying && year >= dataset.maxYear) {
      setYear(dataset.minYear);
    }

    setIsPlaying((prev) => !prev);
  }

  function handleCycleSpeed() {
    setSpeed((prev) => {
      const idx = PLAYBACK_SPEEDS.indexOf(prev);
      const nextIdx = (idx + 1) % PLAYBACK_SPEEDS.length;

      return PLAYBACK_SPEEDS[nextIdx];
    });
  }

  function handleResetTimeline() {
    setIsPlaying(false);
    if (dataset) {
      setYear(dataset.maxYear);
    }
  }

  function handleToggleCountry(iso3: string) {
    flashHighlight(iso3);
    setCompareCountries((prev) => {
      if (prev.includes(iso3)) {
        if (prev.length === 1) {
          return prev;
        }

        return prev.filter((code) => code !== iso3);
      }

      if (prev.length >= 8) {
        return [...prev.slice(1), iso3];
      }

      return [...prev, iso3];
    });
  }

  function handleSelectFromSearch(iso3: string) {
    flashHighlight(iso3);
    setCompareCountries((prev) => {
      if (prev.includes(iso3)) {
        return prev;
      }

      if (prev.length >= 8) {
        return [...prev.slice(1), iso3];
      }

      return [...prev, iso3];
    });
  }

  function handleAddCompareCountry(iso3: string) {
    flashHighlight(iso3);
    setCompareCountries((prev) => {
      if (prev.includes(iso3) || prev.length >= 8) {
        return prev;
      }

      return [...prev, iso3];
    });
  }

  function handleRemoveCompareCountry(iso3: string) {
    setCompareCountries((prev) => {
      if (prev.length <= 1) {
        return prev;
      }
      return prev.filter((code) => code !== iso3);
    });
  }

  function handleResetDefaultCountries() {
    setCompareCountries([...DEFAULT_COMPARE_COUNTRIES]);
  }

  async function handleShareLink() {
    if (typeof window === "undefined") {
      return;
    }

    const params = new URLSearchParams();
    params.set("year", String(year));
    params.set("region", region);
    params.set("metric", metric);
    params.set("compare", compareCountries.join(","));
    params.set("lang", locale);

    const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}?${params.toString()}`,
    );

    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Clipboard API may be blocked in non-HTTPS contexts; still acknowledge updated URL
    }

    setCopiedShare(true);
    setTimeout(() => {
      setCopiedShare(false);
    }, 2000);
  }

  const currentRecords = useMemo(() => {
    if (!dataset) {
      return [];
    }

    return dataset.recordsByYear[String(year)] ?? [];
  }, [dataset, year]);

  const previousRecords = useMemo(() => {
    if (!dataset) {
      return [];
    }

    return dataset.recordsByYear[String(year - 1)] ?? [];
  }, [dataset, year]);

  const kpis = useMemo(() => {
    if (!dataset) {
      return null;
    }

    return computeDashboardKpis(dataset, year, region);
  }, [dataset, year, region]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error || !dataset || !kpis) {
    return (
      <div
        className={cn(
          "min-h-screen bg-[#0B1120] flex items-center justify-center p-6",
        )}
      >
        <div
          className={cn(
            "max-w-md w-full p-6 text-center space-y-4",
            "rounded-2xl border border-slate-800 bg-[#111827]",
          )}
        >
          <div
            className={cn(
              "mx-auto flex h-12 w-12 items-center justify-center",
              "rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400",
            )}
          >
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-semibold text-white">{t.errorTitle}</h1>
          <p className="text-xs text-slate-400">{error ?? t.errorDefault}</p>
          <button
            type="button"
            onClick={loadDataset}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs",
              "bg-cyan-400 font-semibold text-slate-950",
              "hover:bg-cyan-300 transition-colors cursor-pointer",
            )}
          >
            <RotateCw className="h-3.5 w-3.5" />
            <span>{t.retry}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "min-h-screen bg-[#0B1120] text-slate-100 px-3 py-3",
        "bg-[radial-gradient(ellipse_at_top,#13223b_0%,#0B1120_50%)]",
        "sm:px-5 sm:py-4 lg:px-6",
      )}
    >
      <div className="mx-auto max-w-[1600px] space-y-3.5">
        {/* Top Navigation Bar */}
        <TopNavbar
          locale={locale}
          onLocaleChange={setLocale}
          region={region}
          onRegionChange={setRegion}
          countries={dataset.countries}
          onSelectCountry={handleSelectFromSearch}
          dataSource={dataset.source}
          dataNote={dataset.warning}
          onShareLink={handleShareLink}
          copiedShare={copiedShare}
        />

        {/* Graceful Fallback Notice (shown only when running on offline reference dataset) */}
        {dataset.source === "fallback" && dataset.warning ? (
          <div
            className={cn(
              "flex items-center justify-between gap-3 rounded-xl border",
              "border-amber-500/30 bg-amber-500/10 px-3.5 py-2",
              "text-xs text-amber-200",
            )}
          >
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
              <span className="truncate">{dataset.warning}</span>
            </div>
            <button
              type="button"
              onClick={loadDataset}
              className={cn(
                "shrink-0 rounded-md border border-amber-400/40",
                "bg-amber-500/15 px-2.5 py-1 text-[10px] font-medium",
                "hover:bg-amber-500/25 cursor-pointer",
              )}
            >
              {t.retryLive}
            </button>
          </div>
        ) : null}

        {/* Timeline Control Bar */}
        <TimelineControlBar
          locale={locale}
          minYear={dataset.minYear}
          maxYear={dataset.maxYear}
          year={year}
          onYearChange={(nextYear) => {
            setIsPlaying(false);
            setYear(nextYear);
          }}
          isPlaying={isPlaying}
          onTogglePlay={handleTogglePlay}
          speed={speed}
          onCycleSpeed={handleCycleSpeed}
          onReset={handleResetTimeline}
          metric={metric}
          onMetricChange={setMetric}
        />

        {/* 4 KPI Summary Cards */}
        <KpiCards locale={locale} kpis={kpis} year={year} region={region} />

        {/* Main Visualization Row: 2-Column Asymmetric Grid */}
        <div className={cn("grid grid-cols-1 gap-3.5", "lg:grid-cols-12")}>
          <div className={cn("lg:col-span-7", "xl:col-span-8")}>
            <ChoroplethWorldMap
              locale={locale}
              year={year}
              records={currentRecords}
              region={region}
              metric={metric}
              compareCountries={compareCountries}
              highlightedIso3={highlightedIso3}
              onToggleCountry={handleToggleCountry}
            />
          </div>

          <div className={cn("lg:col-span-5", "xl:col-span-4")}>
            <BarChartRace
              locale={locale}
              year={year}
              currentRecords={currentRecords}
              previousRecords={previousRecords}
              region={region}
              metric={metric}
              compareCountries={compareCountries}
              highlightedIso3={highlightedIso3}
              onToggleCountry={handleToggleCountry}
            />
          </div>
        </div>

        {/* Bottom Analytics Row */}
        <div className={cn("grid gap-3.5 grid-cols-1", "lg:grid-cols-12")}>
          <div className={cn("lg:col-span-7", "xl:col-span-8")}>
            <HistoricalComparisonChart
              locale={locale}
              dataset={dataset}
              year={year}
              metric={metric}
              compareCountries={compareCountries}
              onAddCountry={handleAddCompareCountry}
              onRemoveCountry={handleRemoveCompareCountry}
              onResetDefaultCountries={handleResetDefaultCountries}
            />
          </div>

          <div className={cn("lg:col-span-5", "xl:col-span-4")}>
            <RegionalDistributionPanel
              locale={locale}
              year={year}
              records={currentRecords}
            />
          </div>
        </div>

        {/* Subtle Footer */}
        <footer
          className={cn(
            "flex flex-wrap items-center justify-between gap-2",
            "px-1 pt-1 pb-2 text-[11px] text-slate-500",
          )}
        >
          <span>{t.footerSources}</span>
          <span className="font-mono">
            {dataset.source === "live"
              ? t.footerStatusLive
              : t.footerStatusFallback}{" "}
            •{" "}
            {t.footerUpdated(formatUpdatedTimestamp(dataset.updatedAt, locale))}{" "}
            • {t.footerShortcut}
          </span>
        </footer>
      </div>
    </div>
  );
}

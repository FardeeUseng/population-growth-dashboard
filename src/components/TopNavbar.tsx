"use client";

import {
  X,
  Check,
  Globe,
  Search,
  Share2,
  Activity,
  RefreshCw,
} from "lucide-react";
import React, { useEffect, useMemo, useRef, useState } from "react";

import type { CountrySummary, RegionFilter } from "@/types/population";

import CountryFlag from "@/components/CountryFlag";

import {
  getTranslations,
  getLocalizedCountryName,
  getLocalizedSubregionLabel,
  getLocalizedRegionPillLabel,
  type Locale,
} from "@/lib/i18n/translations";
import { cn } from "@/utils/cn";
import { REGION_PILL_OPTIONS } from "@/utils/regions";
import { formatCompactPopulation } from "@/utils/formatters";

interface TopNavbarProps {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  region: RegionFilter;
  onRegionChange: (region: RegionFilter) => void;
  countries: CountrySummary[];
  onSelectCountry: (iso3: string) => void;
  dataSource: "live" | "fallback";
  dataNote?: string;
  onShareLink: () => void;
  copiedShare: boolean;
}

export default function TopNavbar({
  locale,
  region,
  dataNote,
  countries,
  dataSource,
  copiedShare,
  onShareLink,
  onLocaleChange,
  onRegionChange,
  onSelectCountry,
}: TopNavbarProps) {
  const t = getTranslations(locale);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (!searchRef.current) {
        return;
      }

      if (!searchRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const searchResults = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return countries.slice(0, 8);
    }

    return countries
      .filter((country) => {
        const thaiName = getLocalizedCountryName(country, "th").toLowerCase();
        const thaiSubregion = getLocalizedSubregionLabel(
          country.subregion || country.region,
          "th",
        ).toLowerCase();

        return (
          country.name.toLowerCase().includes(trimmed) ||
          thaiName.includes(trimmed) ||
          country.iso3.toLowerCase().includes(trimmed) ||
          country.region.toLowerCase().includes(trimmed) ||
          country.subregion.toLowerCase().includes(trimmed) ||
          thaiSubregion.includes(trimmed)
        );
      })
      .slice(0, 8);
  }, [countries, query]);

  function handleSelectResult(iso3: string) {
    onSelectCountry(iso3);
    setQuery("");
    setOpen(false);
  }

  return (
    <header
      className={cn(
        "relative z-40 rounded-2xl border px-3.5 py-2.5",
        "bg-[#111827]/95 border-slate-800/90 backdrop-blur-md shadow-[0_8px_30px_rgba(0,0,0,0.28)]",
        "sm:px-4",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Branding + Live API Status Badge */}
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center",
              "rounded-xl shadow-[0_0_18px_rgba(34,211,238,0.16)]",
              "bg-gradient-to-br from-cyan-500/20 to-teal-500/15 border border-cyan-400/30",
            )}
          >
            <Activity className="h-5 w-5 text-cyan-300" strokeWidth={2.2} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span
                className={cn(
                  "text-sm font-bold tracking-[0.06em] text-slate-50 leading-none",
                  "sm:text-[15px]",
                )}
              >
                POPULATION LABS
              </span>
              <span
                title={dataNote ?? t.badgeTooltipFallback}
                className={cn(
                  "hidden sm:inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-medium border",
                  dataSource === "live" &&
                    "bg-slate-800/90 text-slate-300 border-slate-700/80",
                  dataSource !== "live" &&
                    "bg-amber-500/10 text-amber-300 border-amber-500/30",
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    dataSource === "live" &&
                      "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]",
                    dataSource !== "live" && "bg-amber-400",
                  )}
                />
                {dataSource === "live" ? t.badgeLive : t.badgeFallback}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-tight mt-0.5 truncate">
              {t.brandSubtitle}
            </p>
          </div>
        </div>

        {/* Region Filter Pills */}
        <nav
          aria-label={t.regionNavAria}
          className={cn(
            "order-3 overflow-x-auto",
            "xl:order-2 w-full xl:w-auto",
          )}
        >
          <div
            className={cn(
              "inline-flex items-center gap-0.5 p-1 min-w-max",
              "rounded-full border border-slate-700/70 bg-[#0B1120]/90",
            )}
          >
            {REGION_PILL_OPTIONS.map((option) => {
              const isActive = region === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onRegionChange(option.value)}
                  className={cn(
                    "px-2.5 py-1 text-[11px] font-medium",
                    "rounded-full whitespace-nowrap cursor-pointer transition-all duration-150",
                    "sm:px-3 sm:text-xs",
                    isActive &&
                      "bg-cyan-400 text-slate-950 font-semibold shadow-[0_0_16px_rgba(34,211,238,0.45)]",
                    !isActive &&
                      "text-slate-300 hover:text-white hover:bg-slate-800/80",
                  )}
                >
                  {getLocalizedRegionPillLabel(option.value, locale)}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Quick Search + Language Switcher + Sync Status + Share */}
        <div
          className={cn(
            "order-2 flex items-center gap-2 ml-auto",
            "xl:order-3 xl:ml-0",
          )}
        >
          <div ref={searchRef} className="relative">
            <div
              className={cn(
                "flex items-center gap-2 border px-3 py-1.5 w-[160px]",
                "border-slate-700/80 bg-[#0B1120]/90 rounded-xl",
                "focus-within:border-cyan-400/70 focus-within:ring-2",
                "focus-within:ring-cyan-400/20 transition-all",
                "sm:w-[200px]",
              )}
            >
              <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <input
                type="text"
                value={query}
                onFocus={() => {
                  setOpen(true);
                }}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setOpen(true);
                }}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchAria}
                className={cn(
                  "w-full bg-transparent text-xs text-slate-100",
                  "placeholder:text-slate-500 focus:outline-none",
                )}
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                  }}
                  aria-label={t.searchClearAria}
                  className="text-slate-500 hover:text-slate-300 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>

            {open ? (
              <div
                className={cn(
                  "absolute right-0 mt-2 w-72 rounded-xl border overflow-hidden z-50",
                  "border-slate-700/90 bg-[#0F172A]/98 backdrop-blur-xl shadow-[0_16px_45px_rgba(0,0,0,0.55)]",
                )}
              >
                <div
                  className={cn(
                    "px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider",
                    "border-b border-slate-800 text-slate-400",
                  )}
                >
                  {query.trim() ? t.searchHeaderMatching : t.searchHeaderTop}
                </div>
                {searchResults.length === 0 ? (
                  <div className="px-3 py-4 text-xs text-slate-400 text-center">
                    {t.searchEmpty}
                  </div>
                ) : (
                  <ul className="max-h-64 overflow-y-auto divide-y divide-slate-800/70">
                    {searchResults.map((country) => {
                      const displayName = getLocalizedCountryName(
                        country,
                        locale,
                      );
                      const regionLabel = getLocalizedSubregionLabel(
                        country.region,
                        locale,
                      );
                      return (
                        <li key={country.iso3}>
                          <button
                            type="button"
                            onClick={() => {
                              handleSelectResult(country.iso3);
                            }}
                            className={cn(
                              "w-full flex items-center justify-between gap-2 px-3 py-2 text-left",
                              "hover:bg-slate-800/80 transition-colors cursor-pointer",
                            )}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <CountryFlag
                                src={country.flagSvg}
                                name={displayName}
                                iso3={country.iso3}
                                className="w-5 h-3.5"
                              />
                              <div className="min-w-0">
                                <div
                                  className={cn(
                                    "text-xs font-medium text-slate-100 truncate",
                                  )}
                                >
                                  {displayName}
                                </div>
                                <div className="text-[10px] text-slate-400 truncate">
                                  {regionLabel} • {country.iso3}
                                </div>
                              </div>
                            </div>
                            <span
                              className={cn(
                                "text-[11px] font-mono text-cyan-300",
                                "shrink-0 tabular-nums",
                              )}
                            >
                              {formatCompactPopulation(
                                country.latestPopulation,
                              )}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            ) : null}
          </div>

          {/* Language Switcher Pill */}
          <div
            role="group"
            aria-label={t.languageSwitchAria}
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full border",
              "border-slate-700/80 bg-[#0B1120]/90 p-0.5 shrink-0",
            )}
          >
            <Globe
              className={cn(
                "ml-1.5 mr-0.5 h-3 w-3 text-slate-400 hidden",
                "sm:block",
              )}
            />
            <button
              type="button"
              onClick={() => {
                onLocaleChange("en");
              }}
              aria-pressed={locale === "en"}
              className={cn(
                "rounded-full px-2 py-1 text-[10px] font-semibold transition-all cursor-pointer",
                locale === "en" &&
                  "bg-cyan-400 text-slate-950 shadow-[0_0_12px_rgba(34,211,238,0.4)]",
                locale !== "en" && "text-slate-400 hover:text-slate-100",
              )}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => {
                onLocaleChange("th");
              }}
              aria-pressed={locale === "th"}
              className={cn(
                "rounded-full px-2 py-1 text-[10px] font-semibold transition-all cursor-pointer",
                locale === "th" &&
                  "bg-cyan-400 text-slate-950 shadow-[0_0_12px_rgba(34,211,238,0.4)]",
                locale !== "th" && "text-slate-400 hover:text-slate-100",
              )}
            >
              ไทย
            </button>
          </div>

          <button
            type="button"
            onClick={onShareLink}
            title={t.shareTitle}
            className={cn(
              "hidden items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium",
              "rounded-full border border-emerald-500/35 bg-emerald-500/10 text-emerald-300",
              "hover:bg-emerald-500/20 transition-colors cursor-pointer whitespace-nowrap",
              "2xl:inline-flex",
            )}
          >
            {copiedShare ? (
              <Check className="h-3.5 w-3.5 text-emerald-300" />
            ) : (
              <RefreshCw className="h-3 w-3 text-emerald-300" />
            )}
            <span>{copiedShare ? t.linkCopied : t.syncAuto}</span>
          </button>

          <button
            type="button"
            onClick={onShareLink}
            title={t.shareTitle}
            aria-label={t.shareTitle}
            className={cn(
              "inline-flex h-8 w-8 items-center justify-center border",
              "rounded-xl border-slate-700/80 bg-[#0B1120]/90 text-slate-300",
              "hover:text-cyan-300 hover:border-cyan-500/50 transition-colors cursor-pointer shrink-0",
            )}
          >
            {copiedShare ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Share2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

import type { RegionFilter } from "@/types/population";

export type Locale = "en" | "th";

export const SUPPORTED_LOCALES: Locale[] = ["en", "th"];

export function normalizeLocale(raw: string | null | undefined): Locale {
  if (!raw) {
    return "en";
  }

  const lower = raw.trim().toLowerCase();
  if (lower === "th" || lower.startsWith("th-")) {
    return "th";
  }

  return "en";
}

const thaiDisplayNamesCache: {
  instance: Intl.DisplayNames | null;
  initialized: boolean;
} = {
  instance: null,
  initialized: false,
};

function getThaiRegionDisplayNames(): Intl.DisplayNames | null {
  if (thaiDisplayNamesCache.initialized) {
    return thaiDisplayNamesCache.instance;
  }

  thaiDisplayNamesCache.initialized = true;
  if (typeof Intl === "undefined" || typeof Intl.DisplayNames !== "function") {
    return null;
  }

  try {
    thaiDisplayNamesCache.instance = new Intl.DisplayNames(["th"], {
      type: "region",
    });
    return thaiDisplayNamesCache.instance;
  } catch {
    return null;
  }
}

function extractIso2FromFlagUrl(flagSvg: string): string | null {
  if (!flagSvg) {
    return null;
  }

  const match = flagSvg.match(/\/([a-z]{2})\.(?:svg|png)(?:\?|$)/i);
  if (!match || !match[1]) {
    return null;
  }

  return match[1].toUpperCase();
}

export function getLocalizedCountryName(
  country: { name: string; flagSvg: string; iso3: string },
  locale: Locale,
): string {
  if (locale !== "th") {
    return country.name;
  }

  const iso2 = extractIso2FromFlagUrl(country.flagSvg);
  if (!iso2) {
    return country.name;
  }

  const displayNames = getThaiRegionDisplayNames();
  if (!displayNames) {
    return country.name;
  }

  try {
    const localized = displayNames.of(iso2);
    if (!localized || localized === iso2) {
      return country.name;
    }

    return localized;
  } catch {
    return country.name;
  }
}

const REGION_FILTER_LABELS: Record<Locale, Record<RegionFilter, string>> = {
  en: {
    all: "All World",
    "asia-pacific": "Asia-Pacific",
    africa: "Africa",
    europe: "Europe",
    americas: "Americas",
    oceania: "Oceania",
  },
  th: {
    all: "ทั่วโลก",
    "asia-pacific": "เอเชีย-แปซิฟิก",
    africa: "แอฟริกา",
    europe: "ยุโรป",
    americas: "อเมริกา",
    oceania: "โอเชียเนีย",
  },
};

export function getLocalizedRegionPillLabel(
  filter: RegionFilter,
  locale: Locale,
): string {
  return REGION_FILTER_LABELS[locale][filter];
}

export function getLocalizedRegionHeadingLabel(
  filter: RegionFilter,
  locale: Locale,
): string {
  if (filter === "all") {
    if (locale === "th") {
      return "ทั่วโลก";
    }

    return "World";
  }

  return REGION_FILTER_LABELS[locale][filter];
}

const CONTINENT_LABELS_TH: Record<string, string> = {
  Asia: "เอเชีย",
  Africa: "แอฟริกา",
  Americas: "อเมริกา",
  Europe: "ยุโรป",
  Oceania: "โอเชียเนีย",
  Other: "อื่นๆ",
};

export function getLocalizedContinentLabel(
  region: string,
  locale: Locale,
): string {
  if (locale !== "th") {
    return region;
  }

  return CONTINENT_LABELS_TH[region] ?? region;
}

const SUBREGION_LABELS_TH: Record<string, string> = {
  "Sub-Saharan Africa": "แอฟริกาใต้ซาฮารา",
  "Western Africa": "แอฟริกาตะวันตก",
  "Eastern Africa": "แอฟริกาตะวันออก",
  "Middle Africa": "แอฟริกากลาง",
  "Southern Africa": "แอฟริกาตอนใต้",
  "Northern Africa": "แอฟริกาเหนือ",
  "Southern Asia": "เอเชียใต้",
  "South Asia": "เอเชียใต้",
  "South-Eastern Asia": "เอเชียตะวันออกเฉียงใต้",
  "Southeast Asia": "เอเชียตะวันออกเฉียงใต้",
  "Eastern Asia": "เอเชียตะวันออก",
  "East Asia": "เอเชียตะวันออก",
  "Western Asia": "เอเชียตะวันตก",
  "Central Asia": "เอเชียกลาง",
  "Middle East": "ตะวันออกกลาง",
  "Northern Europe": "ยุโรปเหนือ",
  "Western Europe": "ยุโรปตะวันตก",
  "Eastern Europe": "ยุโรปตะวันออก",
  "Southern Europe": "ยุโรปใต้",
  "Central Europe": "ยุโรปกลาง",
  "Southeast Europe": "ยุโรปตะวันออกเฉียงใต้",
  Europe: "ยุโรป",
  "North America": "อเมริกาเหนือ",
  "Northern America": "อเมริกาเหนือ",
  "Central America": "อเมริกากลาง",
  "South America": "อเมริกาใต้",
  "Latin America": "ละตินอเมริกา",
  Caribbean: "แคริบเบียน",
  "Australia and New Zealand": "ออสเตรเลียและนิวซีแลนด์",
  Melanesia: "เมลานีเซีย",
  Micronesia: "ไมโครนีเซีย",
  Polynesia: "โพลินีเซีย",
  Oceania: "โอเชียเนีย",
};

export function getLocalizedSubregionLabel(
  subregion: string,
  locale: Locale,
): string {
  if (locale !== "th") {
    return subregion;
  }

  return (
    SUBREGION_LABELS_TH[subregion] ??
    CONTINENT_LABELS_TH[subregion] ??
    subregion
  );
}

export interface TranslationStrings {
  brandSubtitle: string;
  badgeLive: string;
  badgeFallback: string;
  badgeTooltipFallback: string;
  regionNavAria: string;
  searchPlaceholder: string;
  searchAria: string;
  searchClearAria: string;
  searchHeaderMatching: string;
  searchHeaderTop: string;
  searchEmpty: string;
  syncAuto: string;
  linkCopied: string;
  shareTitle: string;
  retryLive: string;
  retry: string;
  errorTitle: string;
  errorDefault: string;
  timelineAria: string;
  sliderAria: string;
  play: string;
  pause: string;
  speedTitle: (options: string) => string;
  resetTimelineTitle: string;
  viewLabel: string;
  viewBarRace: string;
  viewWorldMap: string;
  viewComparison: string;
  metricLabel: string;
  metricAria: string;
  metricPopulation: string;
  metricGrowth: string;
  kpiSectionAria: string;
  kpiTotalTitle: (regionLabel: string, year: number) => string;
  kpiCountriesTracked: (count: number) => string;
  kpiAvgGrowthTitle: string;
  kpiPeakCaptionFallback: string;
  kpiPeakCaption: (
    scopeLabel: string,
    relation: "down" | "peak",
    peakPct: string,
    peakYear: number,
  ) => string;
  kpiMostPopulatedTitle: string;
  kpiFastestGrowthTitle: string;
  noData: string;
  mapSectionAria: string;
  mapTitle: (year: number) => string;
  mapSubtitleGrowth: string;
  mapSubtitlePopulation: string;
  mapNationsCount: (count: number) => string;
  zoomIn: string;
  zoomOut: string;
  resetZoom: string;
  tooltipPopulation: string;
  tooltipAnnualGrowth: string;
  tooltipGlobalRank: (rank: number) => string;
  tooltipInComparison: string;
  tooltipClickToAdd: string;
  legendLow: string;
  legendMid: string;
  legendHigh: string;
  raceSectionAria: string;
  raceTitlePopulation: (regionPrefix: string) => string;
  raceTitleGrowth: (regionPrefix: string) => string;
  raceSubtitle: (year: number) => string;
  raceEmpty: string;
  rankUp: (delta: number) => string;
  rankDown: (delta: number) => string;
  rankSame: string;
  compareSectionAria: string;
  compareTitleSea: (minYear: number, maxYear: number) => string;
  compareTitleDefault: (minYear: number, maxYear: number) => string;
  compareSubtitleGrowth: string;
  compareSubtitlePopulation: string;
  compareRemoveAria: (name: string) => string;
  compareAdd: string;
  compareAddPlaceholder: string;
  compareAddEmpty: string;
  compareResetSea: string;
  compareEmptySelection: string;
  tooltipYear: (year: number | string) => string;
  regionalSectionAria: string;
  regionalTitle: string;
  regionalSubtitle: (year: number) => string;
  regionalDonutTitle: string;
  regionalGrowthTitle: string;
  footerSources: string;
  footerStatusLive: string;
  footerStatusFallback: string;
  footerUpdated: (dateLabel: string) => string;
  footerShortcut: string;
  languageSwitchAria: string;
}

const EN_STRINGS: TranslationStrings = {
  brandSubtitle: "Global Population Growth Dashboard • v2.1",
  badgeLive: "World Bank Live + ISO Countries",
  badgeFallback: "Reference Fallback Dataset",
  badgeTooltipFallback: "Synced with World Bank Open Data & ISO metadata",
  regionNavAria: "Region filters",
  searchPlaceholder: "Search country or region...",
  searchAria: "Search country or region",
  searchClearAria: "Clear search",
  searchHeaderMatching: "Matching Countries",
  searchHeaderTop: "Top Countries",
  searchEmpty: "No matching countries found.",
  syncAuto: "Sync: Auto",
  linkCopied: "Link Copied",
  shareTitle: "Copy shareable view link",
  retryLive: "Retry Live",
  retry: "Retry",
  errorTitle: "Failed to load global population data",
  errorDefault: "An unexpected response was returned by /api/population.",
  timelineAria: "Timeline controls",
  sliderAria: "Select year",
  play: "PLAY",
  pause: "PAUSE",
  speedTitle: (options) => `Playback speed (options: ${options}x)`,
  resetTimelineTitle: "Reset timeline to latest year",
  viewLabel: "View:",
  viewBarRace: "Bar Chart Race",
  viewWorldMap: "World Map",
  viewComparison: "Comparison Matrix",
  metricLabel: "Metric:",
  metricAria: "Select dashboard metric",
  metricPopulation: "Total Population",
  metricGrowth: "Annual Growth Rate %",
  kpiSectionAria: "Key population indicators",
  kpiTotalTitle: (regionLabel, year) => `${regionLabel} Population (${year})`,
  kpiCountriesTracked: (count) => `${count} countries tracked`,
  kpiAvgGrowthTitle: "Avg. Annual Growth Rate",
  kpiPeakCaptionFallback: "Weighted across active countries",
  kpiPeakCaption: (scopeLabel, relation, peakPct, peakYear) => {
    const phrase = relation === "down" ? "down from" : "peaking at";
    return `${scopeLabel} avg ${phrase} ${peakPct}% in ${peakYear}`;
  },
  kpiMostPopulatedTitle: "Most Populated",
  kpiFastestGrowthTitle: "Fastest Annual Growth",
  noData: "No data",
  mapSectionAria: "Interactive choropleth world map",
  mapTitle: (year) => `Interactive Choropleth World Map (${year})`,
  mapSubtitleGrowth:
    "Color-scaled by annual population growth rate % • Click any country to compare",
  mapSubtitlePopulation:
    "Log-scaled by total population • Click any country to add or remove from comparison",
  mapNationsCount: (count) => `${count} nations`,
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  resetZoom: "Reset map zoom",
  tooltipPopulation: "Population:",
  tooltipAnnualGrowth: "Annual Growth:",
  tooltipGlobalRank: (rank) => `Global Rank: #${rank}`,
  tooltipInComparison: "✓ In comparison chart — click to remove",
  tooltipClickToAdd: "Click country to add to comparison",
  legendLow: "Low (10k)",
  legendMid: "Mid (50M)",
  legendHigh: "High (1B+)",
  raceSectionAria: "Top 10 animated bar chart race",
  raceTitlePopulation: (prefix) =>
    `Top 10 ${prefix}Countries by Population (Bar Chart Race)`,
  raceTitleGrowth: (prefix) => `Top 10 ${prefix}Fastest Growth (Race)`,
  raceSubtitle: (year) => `Year ${year} • Click any country bar to compare`,
  raceEmpty: "No country records available for this selection.",
  rankUp: (delta) => `Up ${delta} rank`,
  rankDown: (delta) => `Down ${delta} rank`,
  rankSame: "Unchanged",
  compareSectionAria: "Historical growth comparison line chart",
  compareTitleSea: (minYear, maxYear) =>
    `Southeast Asia Historical Growth (${minYear}–${maxYear})`,
  compareTitleDefault: (minYear, maxYear) =>
    `Historical Growth Comparison (${minYear}–${maxYear})`,
  compareSubtitleGrowth:
    "Annual population growth rate (%) trajectory • Vertical guide marks selected year",
  compareSubtitlePopulation:
    "Total population trajectory • Click countries on the map or use chips below",
  compareRemoveAria: (name) => `Remove ${name}`,
  compareAdd: "Add",
  compareAddPlaceholder: "Add country...",
  compareAddEmpty: "No countries match your filter.",
  compareResetSea: "Reset SEA",
  compareEmptySelection:
    "Select at least one country from the map, bar race, or Add button.",
  tooltipYear: (year) => `Year ${year}`,
  regionalSectionAria: "Regional population distribution and growth rate",
  regionalTitle: "Regional Population Distribution & Growth YoY",
  regionalSubtitle: (year) =>
    `Global breakdown across continents & sub-regions (${year})`,
  regionalDonutTitle: "Global Share by Continent",
  regionalGrowthTitle: "Growth Rate %",
  footerSources:
    "Sources: World Bank Open Data (SP.POP.TOTL, SP.POP.GROW) & ISO Country Metadata",
  footerStatusLive: "Live Sync",
  footerStatusFallback: "Reference Snapshot",
  footerUpdated: (dateLabel) => `Updated ${dateLabel}`,
  footerShortcut: "Press Space to Play/Pause",
  languageSwitchAria: "Switch language",
};

const TH_STRINGS: TranslationStrings = {
  brandSubtitle: "แดชบอร์ดวิเคราะห์การเติบโตประชากรโลก • v2.1",
  badgeLive: "ข้อมูลสด World Bank + มาตรฐาน ISO",
  badgeFallback: "ชุดข้อมูลอ้างอิงสำรอง",
  badgeTooltipFallback: "ซิงค์ข้อมูลจาก World Bank Open Data และฐานข้อมูล ISO",
  regionNavAria: "ตัวกรองภูมิภาค",
  searchPlaceholder: "ค้นหาประเทศหรือภูมิภาค...",
  searchAria: "ค้นหาประเทศหรือภูมิภาค",
  searchClearAria: "ล้างคำค้นหา",
  searchHeaderMatching: "ประเทศที่ตรงกัน",
  searchHeaderTop: "ประเทศประชากรสูงสุด",
  searchEmpty: "ไม่พบประเทศที่ตรงกับคำค้นหา",
  syncAuto: "ซิงค์อัตโนมัติ",
  linkCopied: "คัดลอกลิงก์แล้ว",
  shareTitle: "คัดลอกลิงก์มุมมองนี้",
  retryLive: "ลองเชื่อมต่อใหม่",
  retry: "ลองใหม่",
  errorTitle: "ไม่สามารถโหลดข้อมูลประชากรโลกได้",
  errorDefault: "เกิดข้อผิดพลาดที่ไม่คาดคิดจาก /api/population",
  timelineAria: "แถบควบคุมช่วงเวลา",
  sliderAria: "เลือกปี",
  play: "เล่น",
  pause: "หยุด",
  speedTitle: (options) => `ความเร็วการเล่น (ตัวเลือก: ${options}x)`,
  resetTimelineTitle: "รีเซ็ตกลับไปยังปีล่าสุด",
  viewLabel: "มุมมอง:",
  viewBarRace: "กราฟแท่งแข่งขัน",
  viewWorldMap: "แผนที่โลก",
  viewComparison: "กราฟเปรียบเทียบ",
  metricLabel: "ตัวชี้วัด:",
  metricAria: "เลือกตัวชี้วัด",
  metricPopulation: "ประชากรรวม",
  metricGrowth: "อัตราเติบโตต่อปี %",
  kpiSectionAria: "ตัวชี้วัดประชากรหลัก",
  kpiTotalTitle: (regionLabel, year) => `ประชากร${regionLabel} (${year})`,
  kpiCountriesTracked: (count) => `ติดตามทั้งหมด ${count} ประเทศ`,
  kpiAvgGrowthTitle: "อัตราเติบโตเฉลี่ยต่อปี",
  kpiPeakCaptionFallback: "คำนวณถ่วงน้ำหนักตามประชากรจริง",
  kpiPeakCaption: (scopeLabel, relation, peakPct, peakYear) => {
    const phrase = relation === "down" ? "ลดลงจาก" : "สูงสุดที่";
    return `เฉลี่ย${scopeLabel}${phrase} ${peakPct}% ในปี ${peakYear}`;
  },
  kpiMostPopulatedTitle: "ประชากรมากที่สุด",
  kpiFastestGrowthTitle: "อัตราเติบโตสูงสุดต่อปี",
  noData: "ไม่มีข้อมูล",
  mapSectionAria: "แผนที่โลกเชิงโต้ตอบแบบ Choropleth",
  mapTitle: (year) => `แผนที่โลกแสดงข้อมูลประชากร (${year})`,
  mapSubtitleGrowth:
    "ไล่สีตามอัตราเติบโตประชากรต่อปี (%) • คลิกประเทศเพื่อเปรียบเทียบ",
  mapSubtitlePopulation:
    "ไล่สีแบบลอการิทึมตามประชากรรวม • คลิกประเทศเพื่อเพิ่มหรือลบจากการเปรียบเทียบ",
  mapNationsCount: (count) => `${count} ประเทศ`,
  zoomIn: "ขยายแผนที่",
  zoomOut: "ย่อแผนที่",
  resetZoom: "รีเซ็ตการซูม",
  tooltipPopulation: "ประชากร:",
  tooltipAnnualGrowth: "การเติบโตต่อปี:",
  tooltipGlobalRank: (rank) => `อันดับโลก: #${rank}`,
  tooltipInComparison: "✓ อยู่ในกราฟเปรียบเทียบแล้ว — คลิกเพื่อลบ",
  tooltipClickToAdd: "คลิกประเทศเพื่อเพิ่มในกราฟเปรียบเทียบ",
  legendLow: "ต่ำ (10K)",
  legendMid: "กลาง (50M)",
  legendHigh: "สูง (1B+)",
  raceSectionAria: "10 อันดับประเทศแบบกราฟแท่งแข่งขัน",
  raceTitlePopulation: (prefix) =>
    `10 อันดับประเทศ${prefix}ประชากรสูงสุด (Race)`,
  raceTitleGrowth: (prefix) =>
    `10 อันดับประเทศ${prefix}เติบโตเร็วที่สุด (Race)`,
  raceSubtitle: (year) => `ปี ${year} • คลิกแถบประเทศเพื่อเปรียบเทียบ`,
  raceEmpty: "ไม่มีข้อมูลประเทศสำหรับตัวเลือกนี้",
  rankUp: (delta) => `ขึ้น ${delta} อันดับ`,
  rankDown: (delta) => `ลง ${delta} อันดับ`,
  rankSame: "อันดับคงที่",
  compareSectionAria: "กราฟเส้นเปรียบเทียบแนวโน้มประชากรย้อนหลัง",
  compareTitleSea: (minYear, maxYear) =>
    `แนวโน้มประชากรเอเชียตะวันออกเฉียงใต้ (${minYear}–${maxYear})`,
  compareTitleDefault: (minYear, maxYear) =>
    `เปรียบเทียบแนวโน้มประชากรย้อนหลัง (${minYear}–${maxYear})`,
  compareSubtitleGrowth:
    "แนวโน้มอัตราเติบโตต่อปี (%) • เส้นประแสดงปีที่กำลังเลือก",
  compareSubtitlePopulation:
    "แนวโน้มประชากรรวม • คลิกประเทศบนแผนที่หรือใช้ปุ่มด้านบนเพื่อปรับรายชื่อ",
  compareRemoveAria: (name) => `ลบ ${name}`,
  compareAdd: "เพิ่ม",
  compareAddPlaceholder: "ค้นหาเพื่อเพิ่ม...",
  compareAddEmpty: "ไม่พบประเทศที่ตรงกัน",
  compareResetSea: "รีเซ็ตอาเซียน",
  compareEmptySelection:
    "เลือกอย่างน้อย 1 ประเทศจากแผนที่ กราฟแท่ง หรือปุ่มเพิ่ม",
  tooltipYear: (year) => `ปี ${year}`,
  regionalSectionAria: "สัดส่วนประชากรและอัตราการเติบโตแยกตามภูมิภาค",
  regionalTitle: "สัดส่วนประชากรและอัตราเติบโตรายภูมิภาค",
  regionalSubtitle: (year) => `ภาพรวมทั่วโลกแยกตามทวีปและอนุภูมิภาค (${year})`,
  regionalDonutTitle: "สัดส่วนประชากรตามทวีป",
  regionalGrowthTitle: "อัตราเติบโต %",
  footerSources:
    "แหล่งข้อมูล: World Bank Open Data (SP.POP.TOTL, SP.POP.GROW) และข้อมูลประเทศมาตรฐาน ISO",
  footerStatusLive: "ซิงค์ข้อมูลสด",
  footerStatusFallback: "ข้อมูลอ้างอิง",
  footerUpdated: (dateLabel) => `อัปเดต ${dateLabel}`,
  footerShortcut: "กด Space เพื่อเล่น/หยุด",
  languageSwitchAria: "เปลี่ยนภาษา",
};

export function getTranslations(locale: Locale): TranslationStrings {
  if (locale === "th") {
    return TH_STRINGS;
  }

  return EN_STRINGS;
}

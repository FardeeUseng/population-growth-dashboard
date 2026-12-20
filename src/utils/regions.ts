import type { RegionFilter } from "@/types/population";

export interface RegionPillOption {
  value: RegionFilter;
  label: string;
}

export const REGION_PILL_OPTIONS: RegionPillOption[] = [
  { value: "all", label: "All World" },
  { value: "asia-pacific", label: "Asia-Pacific" },
  { value: "africa", label: "Africa" },
  { value: "europe", label: "Europe" },
  { value: "americas", label: "Americas" },
  { value: "oceania", label: "Oceania" },
];

export const DEFAULT_COMPARE_COUNTRIES = ["IDN", "PHL", "VNM", "THA", "MYS"];

export const COMPARISON_LINE_COLORS = [
  "#3B82F6", // blue (Indonesia)
  "#A855F7", // purple (Philippines)
  "#22D3EE", // cyan (Vietnam)
  "#10B981", // emerald (Thailand)
  "#F59E0B", // amber (Malaysia)
  "#F43F5E", // rose
  "#E879F9", // fuchsia
  "#14B8A6", // teal
  "#FB923C", // orange
  "#60A5FA", // sky
];

export const CONTINENT_COLOR_MAP: Record<string, string> = {
  Asia: "#3B82F6",
  Africa: "#F59E0B",
  Americas: "#A855F7",
  Europe: "#14B8A6",
  Oceania: "#22D3EE",
};

export function normalizeRegionFilter(value: string | null): RegionFilter {
  if (!value) {
    return "all";
  }

  const normalized = value.trim().toLowerCase();

  if (normalized === "asia-pacific" || normalized === "asia") {
    return "asia-pacific";
  }

  if (normalized === "africa") {
    return "africa";
  }

  if (normalized === "europe") {
    return "europe";
  }

  if (normalized === "americas") {
    return "americas";
  }

  if (normalized === "oceania") {
    return "oceania";
  }

  return "all";
}

export function matchesRegionFilter(
  countryRegion: string,
  filter: RegionFilter
): boolean {
  if (filter === "all") {
    return true;
  }

  const normalized = countryRegion.trim().toLowerCase();

  if (filter === "asia-pacific") {
    return normalized === "asia";
  }

  if (filter === "africa") {
    return normalized === "africa";
  }

  if (filter === "europe") {
    return normalized === "europe";
  }

  if (filter === "americas") {
    return normalized === "americas";
  }

  if (filter === "oceania") {
    return normalized === "oceania";
  }

  return true;
}

export function getRegionDisplayLabel(filter: RegionFilter): string {
  const option = REGION_PILL_OPTIONS.find((item) => item.value === filter);
  if (!option) {
    return "World";
  }

  if (filter === "all") {
    return "World";
  }

  return option.label;
}

export function resolveGrowthBucket(
  region: string,
  subregion: string
): { key: string; label: string } | null {
  const reg = region.trim();
  const sub = subregion.trim();

  if (sub === "Sub-Saharan Africa" || sub === "Western Africa" || sub === "Eastern Africa" || sub === "Middle Africa" || sub === "Southern Africa") {
    return { key: "sub-saharan-africa", label: "Sub-Saharan Africa" };
  }

  if (sub === "Southern Asia") {
    return { key: "south-asia", label: "South Asia" };
  }

  if (sub === "Western Asia" || sub === "Northern Africa") {
    return { key: "middle-east", label: "Middle East" };
  }

  if (sub === "South-Eastern Asia") {
    return { key: "southeast-asia", label: "Southeast Asia" };
  }

  if (sub === "South America" || sub === "Central America" || sub === "Caribbean") {
    return { key: "latin-america", label: "Latin America" };
  }

  if (sub === "Eastern Asia") {
    return { key: "east-asia", label: "East Asia" };
  }

  if (reg === "Europe") {
    return { key: "europe", label: "Europe" };
  }

  if (sub === "Northern America" || sub === "North America") {
    return { key: "north-america", label: "North America" };
  }

  if (sub === "Central Asia") {
    return { key: "south-asia", label: "South Asia" };
  }

  if (reg === "Oceania") {
    return { key: "oceania", label: "Oceania" };
  }

  return null;
}

export function getBarColorForRank(rankIndex: number, isHighlighted: boolean): string {
  if (isHighlighted) {
    return "linear-gradient(90deg, #06B6D4 0%, #22D3EE 100%)";
  }

  if (rankIndex === 0) {
    return "linear-gradient(90deg, #F59E0B 0%, #FB923C 100%)";
  }

  if (rankIndex === 1) {
    return "linear-gradient(90deg, #EF4444 0%, #FB7185 100%)";
  }

  if (rankIndex === 2) {
    return "linear-gradient(90deg, #06B6D4 0%, #22D3EE 100%)";
  }

  if (rankIndex === 3) {
    return "linear-gradient(90deg, #2563EB 0%, #3B82F6 100%)";
  }

  if (rankIndex === 4) {
    return "linear-gradient(90deg, #0EA5E9 0%, #38BDF8 100%)";
  }

  return "linear-gradient(90deg, #3B82F6 0%, #60A5FA 100%)";
}

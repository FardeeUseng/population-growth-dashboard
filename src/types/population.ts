import { z } from "zod";

export const REGION_FILTERS = [
  "all",
  "asia-pacific",
  "africa",
  "europe",
  "americas",
  "oceania",
] as const;

export type RegionFilter = (typeof REGION_FILTERS)[number];

export const METRIC_MODES = ["population", "growth"] as const;

export type MetricMode = (typeof METRIC_MODES)[number];

export const PLAYBACK_SPEEDS = [1, 2, 4] as const;

export type PlaybackSpeed = (typeof PLAYBACK_SPEEDS)[number];

export const restCountrySchema = z.object({
  cca3: z.string().length(3),
  ccn3: z.string().optional().default(""),
  name: z.object({
    common: z.string().min(1),
    official: z.string().optional(),
  }),
  flags: z.object({
    svg: z.string().url().optional().default(""),
    png: z.string().url().optional().default(""),
    alt: z.string().optional(),
  }),
  region: z.string().default("Other"),
  subregion: z.string().optional().default(""),
});

export type RestCountryRaw = z.infer<typeof restCountrySchema>;

export const worldBankRowSchema = z.object({
  indicator: z.object({
    id: z.string(),
    value: z.string(),
  }),
  country: z.object({
    id: z.string(),
    value: z.string(),
  }),
  countryiso3code: z.string(),
  date: z.string(),
  value: z.number().nullable(),
});

export type WorldBankRowRaw = z.infer<typeof worldBankRowSchema>;

export const countryRecordSchema = z.object({
  iso3: z.string().length(3),
  ccn3: z.string(),
  name: z.string().min(1),
  flagSvg: z.string(),
  region: z.string(),
  subregion: z.string(),
  year: z.number().int().min(1960).max(2100),
  population: z.number().nonnegative(),
  growthRate: z.number().nullable(),
  globalRank: z.number().int().positive(),
  previousRank: z.number().int().positive().nullable(),
});

export type CountryYearRecord = z.infer<typeof countryRecordSchema>;

export const countrySummarySchema = z.object({
  iso3: z.string().length(3),
  ccn3: z.string(),
  name: z.string().min(1),
  flagSvg: z.string(),
  region: z.string(),
  subregion: z.string(),
  latestYear: z.number().int(),
  latestPopulation: z.number().nonnegative(),
  latestGrowthRate: z.number().nullable(),
});

export type CountrySummary = z.infer<typeof countrySummarySchema>;

export const populationDatasetSchema = z.object({
  source: z.enum(["live", "fallback"]),
  updatedAt: z.string(),
  warning: z.string().optional(),
  minYear: z.number().int(),
  maxYear: z.number().int(),
  years: z.array(z.number().int()),
  countries: z.array(countrySummarySchema),
  recordsByYear: z.record(z.string(), z.array(countryRecordSchema)),
});

export type PopulationDataset = z.infer<typeof populationDatasetSchema>;

export interface DashboardKpis {
  totalPopulation: number;
  previousTotalPopulation: number | null;
  populationDelta: number | null;
  yoyGrowthPct: number | null;
  avgGrowthRate: number | null;
  peakGrowthRate: number | null;
  peakGrowthYear: number | null;
  mostPopulated: CountryYearRecord | null;
  mostPopulatedDelta: number | null;
  fastestGrowing: CountryYearRecord | null;
  sparklineData: Array<{ year: number; value: number }>;
  countryCount: number;
}

export interface RegionalShareItem {
  region: string;
  label: string;
  population: number;
  sharePct: number;
  color: string;
}

export interface SubregionGrowthItem {
  key: string;
  label: string;
  population: number;
  growthRate: number;
}

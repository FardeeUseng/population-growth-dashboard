import { z } from "zod";
import worldCountries from "world-countries";

import {
  restCountrySchema,
  worldBankRowSchema,
  populationDatasetSchema,
  type CountrySummary,
  type CountryYearRecord,
  type PopulationDataset,
  type RestCountryRaw,
  type WorldBankRowRaw,
} from "@/types/population";
import { buildFallbackDataset } from "@/lib/api/fallbackData";

const REST_COUNTRIES_URL =
  "https://restcountries.com/v3.1/all?fields=cca3,ccn3,name,flags,region,subregion";

const WORLD_BANK_POP_URL =
  "https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?date=1960:2024&format=json&per_page=20000";

const WORLD_BANK_GROWTH_URL =
  "https://api.worldbank.org/v2/country/all/indicator/SP.POP.GROW?date=1960:2024&format=json&per_page=20000";

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 12_000;

interface CachedEntry {
  dataset: PopulationDataset;
  expiresAt: number;
}

let memoryCache: CachedEntry | null = null;

const worldBankMetaSchema = z.object({
  page: z.number(),
  pages: z.number(),
  per_page: z.number(),
  total: z.number(),
});

function buildBundledCountriesMap(): Map<string, RestCountryRaw> {
  const byIso3 = new Map<string, RestCountryRaw>();

  for (const country of worldCountries) {
    const iso3 = country.cca3?.toUpperCase();
    const iso2 = country.cca2?.toLowerCase();
    if (!iso3 || iso3.length !== 3) {
      continue;
    }

    const flagUrl = iso2 ? `https://flagcdn.com/${iso2}.svg` : "";
    byIso3.set(iso3, {
      cca3: iso3,
      ccn3: country.ccn3 ?? "",
      name: {
        common: country.name.common,
        official: country.name.official,
      },
      flags: {
        svg: flagUrl,
        png: iso2 ? `https://flagcdn.com/w80/${iso2}.png` : "",
      },
      region: country.region || "Other",
      subregion: country.subregion || country.region || "Other",
    });
  }

  return byIso3;
}

async function fetchJsonWithTimeout(url: string): Promise<unknown> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: 86400 },
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} while fetching ${url}`);
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("json")) {
      throw new Error(`Non-JSON response from ${url}`);
    }

    return await response.json();
  } finally {
    clearTimeout(timeoutId);
  }
}

async function fetchAllWorldBankRows(
  baseUrl: string,
): Promise<WorldBankRowRaw[]> {
  const firstPayload = await fetchJsonWithTimeout(baseUrl);
  if (!Array.isArray(firstPayload) || firstPayload.length < 2) {
    throw new Error(`Unexpected World Bank payload structure from ${baseUrl}`);
  }

  const parsedMeta = worldBankMetaSchema.safeParse(firstPayload[0]);
  const firstRows = z.array(worldBankRowSchema).safeParse(firstPayload[1]);

  if (!firstRows.success) {
    throw new Error(`World Bank row validation failed for ${baseUrl}`);
  }

  const combinedRows: WorldBankRowRaw[] = [...firstRows.data];

  if (!parsedMeta.success || parsedMeta.data.pages <= 1) {
    return combinedRows;
  }

  const pagePromises: Array<Promise<unknown>> = [];
  for (let page = 2; page <= parsedMeta.data.pages; page += 1) {
    pagePromises.push(fetchJsonWithTimeout(`${baseUrl}&page=${page}`));
  }

  const remainingPages = await Promise.all(pagePromises);
  for (const payload of remainingPages) {
    if (!Array.isArray(payload) || payload.length < 2) {
      continue;
    }
    const parsedPageRows = z.array(worldBankRowSchema).safeParse(payload[1]);
    if (parsedPageRows.success) {
      combinedRows.push(...parsedPageRows.data);
    }
  }

  return combinedRows;
}

async function fetchRestCountriesMap(): Promise<Map<string, RestCountryRaw>> {
  const payload = await fetchJsonWithTimeout(REST_COUNTRIES_URL);
  const parsed = z.array(restCountrySchema).safeParse(payload);

  if (!parsed.success) {
    throw new Error("REST Countries API returned deprecated or invalid schema");
  }

  const byIso3 = new Map<string, RestCountryRaw>();
  for (const country of parsed.data) {
    if (!country.cca3) {
      continue;
    }
    byIso3.set(country.cca3.toUpperCase(), country);
  }

  if (byIso3.size < 100) {
    throw new Error("REST Countries API returned incomplete country list");
  }

  return byIso3;
}

function normalizeMergedDataset(
  countriesMap: Map<string, RestCountryRaw>,
  populationRows: WorldBankRowRaw[],
  growthRows: WorldBankRowRaw[],
  metadataNote?: string,
): PopulationDataset {
  const growthLookup = new Map<string, number>();

  for (const row of growthRows) {
    const iso3 = row.countryiso3code.trim().toUpperCase();
    if (!iso3 || !countriesMap.has(iso3) || row.value === null) {
      continue;
    }

    const year = Number.parseInt(row.date, 10);
    if (!Number.isFinite(year)) {
      continue;
    }

    growthLookup.set(`${iso3}:${year}`, Number(row.value.toFixed(2)));
  }

  const rawByYear = new Map<
    number,
    Array<{ iso3: string; population: number }>
  >();
  const yearsSet = new Set<number>();

  for (const row of populationRows) {
    const iso3 = row.countryiso3code.trim().toUpperCase();
    if (!iso3 || !countriesMap.has(iso3)) {
      continue;
    }

    if (row.value === null || !Number.isFinite(row.value) || row.value <= 0) {
      continue;
    }

    const year = Number.parseInt(row.date, 10);
    if (!Number.isFinite(year) || year < 1960 || year > 2100) {
      continue;
    }

    yearsSet.add(year);
    const bucket = rawByYear.get(year) ?? [];
    bucket.push({ iso3, population: Math.round(row.value) });
    rawByYear.set(year, bucket);
  }

  const years = Array.from(yearsSet).sort((a, b) => a - b);
  if (years.length === 0) {
    throw new Error("No valid overlapping country records found after merge");
  }

  const recordsByYear: Record<string, CountryYearRecord[]> = {};
  const previousRanks = new Map<string, number>();
  const previousPopulations = new Map<string, number>();
  const latestByIso3 = new Map<string, CountryYearRecord>();

  for (const year of years) {
    const entries = rawByYear.get(year) ?? [];
    entries.sort((a, b) => b.population - a.population);

    const yearRecords: CountryYearRecord[] = [];
    for (let idx = 0; idx < entries.length; idx += 1) {
      const entry = entries[idx];
      const meta = countriesMap.get(entry.iso3);
      if (!meta) {
        continue;
      }

      const globalRank = idx + 1;
      const previousRank = previousRanks.get(entry.iso3) ?? null;
      const apiGrowth = growthLookup.get(`${entry.iso3}:${year}`);
      let growthRate: number | null =
        apiGrowth !== undefined ? apiGrowth : null;

      if (growthRate === null) {
        const prevPop = previousPopulations.get(entry.iso3);
        if (prevPop && prevPop > 0) {
          growthRate = Number(
            (((entry.population - prevPop) / prevPop) * 100).toFixed(2),
          );
        }
      }

      const record: CountryYearRecord = {
        iso3: entry.iso3,
        ccn3: meta.ccn3,
        name: meta.name.common,
        flagSvg: meta.flags.svg || meta.flags.png || "",
        region: meta.region || "Other",
        subregion: meta.subregion || meta.region || "Other",
        year,
        population: entry.population,
        growthRate,
        globalRank,
        previousRank,
      };

      yearRecords.push(record);
      previousRanks.set(entry.iso3, globalRank);
      previousPopulations.set(entry.iso3, entry.population);
      latestByIso3.set(entry.iso3, record);
    }

    recordsByYear[String(year)] = yearRecords;
  }

  const countries: CountrySummary[] = Array.from(latestByIso3.values())
    .sort((a, b) => b.population - a.population)
    .map((item) => ({
      iso3: item.iso3,
      ccn3: item.ccn3,
      name: item.name,
      flagSvg: item.flagSvg,
      region: item.region,
      subregion: item.subregion,
      latestYear: item.year,
      latestPopulation: item.population,
      latestGrowthRate: item.growthRate,
    }));

  const candidate: PopulationDataset = {
    source: "live",
    updatedAt: new Date().toISOString(),
    warning: metadataNote,
    minYear: years[0],
    maxYear: years[years.length - 1],
    years,
    countries,
    recordsByYear,
  };

  const validated = populationDatasetSchema.safeParse(candidate);
  if (!validated.success) {
    throw new Error("Normalized population dataset failed Zod validation");
  }

  return validated.data;
}

export async function getPopulationDataset(
  forceRefresh = false,
): Promise<PopulationDataset> {
  const now = Date.now();
  if (!forceRefresh && memoryCache && memoryCache.expiresAt > now) {
    return memoryCache.dataset;
  }

  try {
    const [countriesResult, popResult, growthResult] = await Promise.allSettled(
      [
        fetchRestCountriesMap(),
        fetchAllWorldBankRows(WORLD_BANK_POP_URL),
        fetchAllWorldBankRows(WORLD_BANK_GROWTH_URL),
      ],
    );

    if (popResult.status !== "fulfilled") {
      throw new Error(
        popResult.reason instanceof Error
          ? popResult.reason.message
          : "World Bank population indicator request failed",
      );
    }

    const notes: string[] = [];
    let countriesMap: Map<string, RestCountryRaw>;

    if (countriesResult.status === "fulfilled") {
      countriesMap = countriesResult.value;
    } else {
      countriesMap = buildBundledCountriesMap();
      notes.push(
        "Using bundled ISO country metadata (REST Countries v3.1 unavailable)",
      );
    }

    let growthRows: WorldBankRowRaw[] = [];
    if (growthResult.status === "fulfilled") {
      growthRows = growthResult.value;
    } else {
      notes.push("YoY growth rates derived from live World Bank SP.POP.TOTL");
    }

    const dataset = normalizeMergedDataset(
      countriesMap,
      popResult.value,
      growthRows,
      notes.length > 0 ? notes.join(" • ") : undefined,
    );

    memoryCache = {
      dataset,
      expiresAt: now + CACHE_TTL_MS,
    };

    return dataset;
  } catch (error) {
    if (memoryCache) {
      return {
        ...memoryCache.dataset,
        warning:
          error instanceof Error
            ? `Serving cached snapshot (${error.message})`
            : "Serving cached snapshot due to upstream timeout",
      };
    }

    const message =
      error instanceof Error
        ? `Live API unavailable (${error.message}). Showing embedded reference dataset.`
        : "Live API unavailable. Showing embedded reference dataset.";

    return buildFallbackDataset(message);
  }
}

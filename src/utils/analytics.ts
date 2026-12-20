import type {
  MetricMode,
  RegionFilter,
  DashboardKpis,
  PopulationDataset,
  RegionalShareItem,
  CountryYearRecord,
  SubregionGrowthItem,
} from "@/types/population";

import {
  CONTINENT_COLOR_MAP,
  matchesRegionFilter,
  resolveGrowthBucket,
} from "@/utils/regions";

export function filterRecordsByRegion(
  records: CountryYearRecord[],
  region: RegionFilter,
): CountryYearRecord[] {
  if (region === "all") {
    return records;
  }

  return records.filter((record) => matchesRegionFilter(record.region, region));
}

export function computeDashboardKpis(
  dataset: PopulationDataset,
  year: number,
  region: RegionFilter,
): DashboardKpis {
  const currentRecords = filterRecordsByRegion(
    dataset.recordsByYear[String(year)] ?? [],
    region,
  );

  const prevRecords = filterRecordsByRegion(
    dataset.recordsByYear[String(year - 1)] ?? [],
    region,
  );

  const prevByIso = new Map<string, CountryYearRecord>();
  for (const row of prevRecords) {
    prevByIso.set(row.iso3, row);
  }

  let totalPopulation = 0;
  let weightedGrowthSum = 0;
  let weightedGrowthPop = 0;
  let mostPopulated: CountryYearRecord | null = null;
  let fastestGrowing: CountryYearRecord | null = null;

  for (const record of currentRecords) {
    totalPopulation += record.population;

    if (record.growthRate !== null && Number.isFinite(record.growthRate)) {
      weightedGrowthSum += record.growthRate * record.population;
      weightedGrowthPop += record.population;

      // Avoid tiny micro-territories (< 250k) distorting "Fastest Annual Growth" when viewing global/large regions
      const meetsMinPop = region !== "all" || record.population >= 250_000;
      if (meetsMinPop) {
        if (
          !fastestGrowing ||
          record.growthRate > (fastestGrowing.growthRate ?? -Infinity)
        ) {
          fastestGrowing = record;
        }
      }
    }

    if (!mostPopulated || record.population > mostPopulated.population) {
      mostPopulated = record;
    }
  }

  // Fallback if region has only small territories
  if (!fastestGrowing) {
    for (const record of currentRecords) {
      if (record.growthRate === null || !Number.isFinite(record.growthRate)) {
        continue;
      }

      if (
        !fastestGrowing ||
        record.growthRate > (fastestGrowing.growthRate ?? -Infinity)
      ) {
        fastestGrowing = record;
      }
    }
  }

  let previousTotalPopulation: number | null = null;
  let populationDelta: number | null = null;
  let yoyGrowthPct: number | null = null;

  if (prevRecords.length > 0) {
    let prevSum = 0;
    for (const row of prevRecords) {
      prevSum += row.population;
    }

    if (prevSum > 0) {
      previousTotalPopulation = prevSum;
      populationDelta = totalPopulation - prevSum;
      yoyGrowthPct = ((totalPopulation - prevSum) / prevSum) * 100;
    }
  }

  const avgGrowthRate =
    weightedGrowthPop > 0 ? weightedGrowthSum / weightedGrowthPop : null;

  let mostPopulatedDelta: number | null = null;
  if (mostPopulated) {
    const prevMostPop = prevByIso.get(mostPopulated.iso3);
    if (prevMostPop) {
      mostPopulatedDelta = mostPopulated.population - prevMostPop.population;
    }
  }

  // Compute historical sparkline and peak weighted growth year for the selected region
  const sparklineData: Array<{ year: number; value: number }> = [];
  let peakGrowthRate: number | null = null;
  let peakGrowthYear: number | null = null;

  for (const y of dataset.years) {
    const yearRows = filterRecordsByRegion(
      dataset.recordsByYear[String(y)] ?? [],
      region,
    );
    let yTotal = 0;
    let yGrowthWeighted = 0;
    let yGrowthPop = 0;

    for (const row of yearRows) {
      yTotal += row.population;
      if (row.growthRate !== null && Number.isFinite(row.growthRate)) {
        yGrowthWeighted += row.growthRate * row.population;
        yGrowthPop += row.population;
      }
    }

    if (y <= year && yTotal > 0) {
      sparklineData.push({ year: y, value: yTotal });
    }

    if (yGrowthPop > 0) {
      const yAvg = yGrowthWeighted / yGrowthPop;
      if (peakGrowthRate === null || yAvg > peakGrowthRate) {
        peakGrowthRate = yAvg;
        peakGrowthYear = y;
      }
    }
  }

  return {
    totalPopulation,
    previousTotalPopulation,
    populationDelta,
    yoyGrowthPct,
    avgGrowthRate,
    peakGrowthRate,
    peakGrowthYear,
    mostPopulated,
    mostPopulatedDelta,
    fastestGrowing,
    sparklineData,
    countryCount: currentRecords.length,
  };
}

export function getTopTenRecords(
  records: CountryYearRecord[],
  region: RegionFilter,
  metric: MetricMode,
): CountryYearRecord[] {
  const filtered = filterRecordsByRegion(records, region);

  if (metric === "growth") {
    const withGrowth = filtered.filter((item) => {
      if (item.growthRate === null || !Number.isFinite(item.growthRate)) {
        return false;
      }

      if (region === "all" && item.population < 250_000) {
        return false;
      }

      return true;
    });

    const source =
      withGrowth.length >= 10
        ? withGrowth
        : filtered.filter(
            (item) =>
              item.growthRate !== null && Number.isFinite(item.growthRate),
          );

    return [...source]
      .sort((a, b) => (b.growthRate ?? -Infinity) - (a.growthRate ?? -Infinity))
      .slice(0, 10);
  }

  return [...filtered].sort((a, b) => b.population - a.population).slice(0, 10);
}

export function computeRegionalShares(
  records: CountryYearRecord[],
): RegionalShareItem[] {
  const totals = new Map<string, number>();
  let grandTotal = 0;

  for (const record of records) {
    const key = record.region || "Other";
    if (key === "Antarctic" || key === "Other") {
      continue;
    }

    totals.set(key, (totals.get(key) ?? 0) + record.population);
    grandTotal += record.population;
  }

  if (grandTotal <= 0) {
    return [];
  }

  const order = ["Asia", "Africa", "Americas", "Europe", "Oceania"];
  const items: RegionalShareItem[] = [];

  for (const key of order) {
    const population = totals.get(key) ?? 0;
    if (population <= 0) {
      continue;
    }

    items.push({
      region: key,
      label: key,
      population,
      sharePct: (population / grandTotal) * 100,
      color: CONTINENT_COLOR_MAP[key] ?? "#64748B",
    });
  }

  return items.sort((a, b) => b.population - a.population);
}

export function computeSubregionGrowth(
  records: CountryYearRecord[],
): SubregionGrowthItem[] {
  const buckets = new Map<
    string,
    {
      label: string;
      population: number;
      weightedGrowth: number;
      growthPop: number;
    }
  >();

  for (const record of records) {
    const bucket = resolveGrowthBucket(record.region, record.subregion);
    if (!bucket) {
      continue;
    }

    const existing = buckets.get(bucket.key) ?? {
      label: bucket.label,
      population: 0,
      weightedGrowth: 0,
      growthPop: 0,
    };

    existing.population += record.population;

    if (record.growthRate !== null && Number.isFinite(record.growthRate)) {
      existing.weightedGrowth += record.growthRate * record.population;
      existing.growthPop += record.population;
    }

    buckets.set(bucket.key, existing);
  }

  const preferredOrder = [
    "sub-saharan-africa",
    "south-asia",
    "middle-east",
    "latin-america",
    "southeast-asia",
    "east-asia",
    "europe",
    "north-america",
  ];

  const items: SubregionGrowthItem[] = [];

  for (const key of preferredOrder) {
    const data = buckets.get(key);
    if (!data || data.growthPop <= 0) {
      continue;
    }

    items.push({
      key,
      label: data.label,
      population: data.population,
      growthRate: data.weightedGrowth / data.growthPop,
    });
  }

  return items.sort((a, b) => b.growthRate - a.growthRate);
}

export function buildComparisonSeries(
  dataset: PopulationDataset,
  compareIso3List: string[],
  metric: MetricMode,
): Array<Record<string, number | string | null>> {
  if (compareIso3List.length === 0) {
    return [];
  }

  const targetSet = new Set(compareIso3List);
  const rows: Array<Record<string, number | string | null>> = [];

  for (const year of dataset.years) {
    const yearRecords = dataset.recordsByYear[String(year)] ?? [];
    const point: Record<string, number | string | null> = { year };

    for (const iso3 of compareIso3List) {
      point[iso3] = null;
    }

    for (const record of yearRecords) {
      if (!targetSet.has(record.iso3)) {
        continue;
      }

      if (metric === "growth") {
        point[record.iso3] =
          record.growthRate !== null
            ? Number(record.growthRate.toFixed(2))
            : null;
      } else {
        point[record.iso3] = Math.round(record.population);
      }
    }

    rows.push(point);
  }

  return rows;
}

import type {
  CountrySummary,
  CountryYearRecord,
  PopulationDataset,
} from "@/types/population";

interface FallbackSeed {
  iso3: string;
  iso2: string;
  ccn3: string;
  name: string;
  region: string;
  subregion: string;
  anchors: Record<number, number>; // population in millions
}

const ANCHOR_YEARS = [1960, 1970, 1980, 1990, 2000, 2010, 2020, 2024];

const FALLBACK_SEEDS: FallbackSeed[] = [
  { iso3: "IND", iso2: "in", ccn3: "356", name: "India", region: "Asia", subregion: "Southern Asia", anchors: { 1960: 450.5, 1970: 555.2, 1980: 696.8, 1990: 870.6, 2000: 1059.6, 2010: 1240.6, 2020: 1396.4, 2024: 1441.7 } },
  { iso3: "CHN", iso2: "cn", ccn3: "156", name: "China", region: "Asia", subregion: "Eastern Asia", anchors: { 1960: 667.1, 1970: 818.3, 1980: 981.2, 1990: 1135.2, 2000: 1262.6, 2010: 1337.7, 2020: 1411.1, 2024: 1409.6 } },
  { iso3: "USA", iso2: "us", ccn3: "840", name: "United States", region: "Americas", subregion: "Northern America", anchors: { 1960: 180.7, 1970: 205.1, 1980: 227.2, 1990: 249.6, 2000: 282.2, 2010: 309.3, 2020: 331.5, 2024: 341.8 } },
  { iso3: "IDN", iso2: "id", ccn3: "360", name: "Indonesia", region: "Asia", subregion: "South-Eastern Asia", anchors: { 1960: 88.4, 1970: 115.2, 1980: 148.2, 1990: 182.2, 2000: 214.1, 2010: 244.0, 2020: 271.9, 2024: 279.8 } },
  { iso3: "PAK", iso2: "pk", ccn3: "586", name: "Pakistan", region: "Asia", subregion: "Southern Asia", anchors: { 1960: 46.0, 1970: 59.3, 1980: 80.6, 1990: 115.4, 2000: 154.4, 2010: 194.5, 2020: 227.2, 2024: 245.2 } },
  { iso3: "NGA", iso2: "ng", ccn3: "566", name: "Nigeria", region: "Africa", subregion: "Western Africa", anchors: { 1960: 44.9, 1970: 55.6, 1980: 72.9, 1990: 95.2, 2000: 122.9, 2010: 160.9, 2020: 208.3, 2024: 228.3 } },
  { iso3: "BRA", iso2: "br", ccn3: "076", name: "Brazil", region: "Americas", subregion: "South America", anchors: { 1960: 73.1, 1970: 96.4, 1980: 122.3, 1990: 150.7, 2000: 175.9, 2010: 196.4, 2020: 213.2, 2024: 217.6 } },
  { iso3: "BGD", iso2: "bd", ccn3: "050", name: "Bangladesh", region: "Asia", subregion: "Southern Asia", anchors: { 1960: 50.4, 1970: 67.5, 1980: 83.9, 1990: 107.1, 2000: 129.2, 2010: 148.4, 2020: 167.4, 2024: 174.1 } },
  { iso3: "RUS", iso2: "ru", ccn3: "643", name: "Russia", region: "Europe", subregion: "Eastern Europe", anchors: { 1960: 119.9, 1970: 130.4, 1980: 139.0, 1990: 148.0, 2000: 146.6, 2010: 142.8, 2020: 145.6, 2024: 144.1 } },
  { iso3: "MEX", iso2: "mx", ccn3: "484", name: "Mexico", region: "Americas", subregion: "Central America", anchors: { 1960: 36.3, 1970: 50.3, 1980: 67.7, 1990: 81.7, 2000: 97.9, 2010: 112.5, 2020: 126.0, 2024: 129.3 } },
  { iso3: "ETH", iso2: "et", ccn3: "231", name: "Ethiopia", region: "Africa", subregion: "Eastern Africa", anchors: { 1960: 21.7, 1970: 28.3, 1980: 35.0, 1990: 47.9, 2000: 67.0, 2010: 89.2, 2020: 117.2, 2024: 129.7 } },
  { iso3: "JPN", iso2: "jp", ccn3: "392", name: "Japan", region: "Asia", subregion: "Eastern Asia", anchors: { 1960: 93.2, 1970: 104.3, 1980: 116.8, 1990: 123.5, 2000: 126.8, 2010: 128.1, 2020: 126.3, 2024: 123.8 } },
  { iso3: "PHL", iso2: "ph", ccn3: "608", name: "Philippines", region: "Asia", subregion: "South-Eastern Asia", anchors: { 1960: 26.3, 1970: 35.8, 1980: 47.4, 1990: 61.6, 2000: 77.9, 2010: 94.6, 2020: 112.2, 2024: 118.4 } },
  { iso3: "EGY", iso2: "eg", ccn3: "818", name: "Egypt", region: "Africa", subregion: "Northern Africa", anchors: { 1960: 27.0, 1970: 34.8, 1980: 43.7, 1990: 57.2, 2000: 71.4, 2010: 87.3, 2020: 107.5, 2024: 114.5 } },
  { iso3: "COD", iso2: "cd", ccn3: "180", name: "DR Congo", region: "Africa", subregion: "Middle Africa", anchors: { 1960: 15.3, 1970: 20.1, 1980: 26.7, 1990: 35.9, 2000: 48.6, 2010: 66.4, 2020: 92.9, 2024: 105.8 } },
  { iso3: "VNM", iso2: "vn", ccn3: "704", name: "Vietnam", region: "Asia", subregion: "South-Eastern Asia", anchors: { 1960: 32.7, 1970: 41.9, 1980: 52.9, 1990: 66.9, 2000: 79.0, 2010: 87.4, 2020: 96.6, 2024: 99.5 } },
  { iso3: "IRN", iso2: "ir", ccn3: "364", name: "Iran", region: "Asia", subregion: "Southern Asia", anchors: { 1960: 21.4, 1970: 28.4, 1980: 38.5, 1990: 55.8, 2000: 65.5, 2010: 75.4, 2020: 87.3, 2024: 89.8 } },
  { iso3: "TUR", iso2: "tr", ccn3: "792", name: "Turkey", region: "Asia", subregion: "Western Asia", anchors: { 1960: 27.5, 1970: 35.5, 1980: 44.1, 1990: 54.3, 2000: 64.1, 2010: 73.2, 2020: 83.4, 2024: 85.8 } },
  { iso3: "DEU", iso2: "de", ccn3: "276", name: "Germany", region: "Europe", subregion: "Western Europe", anchors: { 1960: 72.8, 1970: 78.2, 1980: 78.3, 1990: 79.4, 2000: 82.2, 2010: 81.8, 2020: 83.2, 2024: 83.5 } },
  { iso3: "THA", iso2: "th", ccn3: "764", name: "Thailand", region: "Asia", subregion: "South-Eastern Asia", anchors: { 1960: 26.6, 1970: 35.8, 1980: 45.7, 1990: 55.2, 2000: 63.1, 2010: 68.3, 2020: 71.5, 2024: 71.8 } },
  { iso3: "GBR", iso2: "gb", ccn3: "826", name: "United Kingdom", region: "Europe", subregion: "Northern Europe", anchors: { 1960: 52.4, 1970: 55.7, 1980: 56.3, 1990: 57.2, 2000: 58.9, 2010: 62.8, 2020: 67.1, 2024: 68.6 } },
  { iso3: "FRA", iso2: "fr", ccn3: "250", name: "France", region: "Europe", subregion: "Western Europe", anchors: { 1960: 46.6, 1970: 51.9, 1980: 55.1, 1990: 58.2, 2000: 60.9, 2010: 65.0, 2020: 67.6, 2024: 68.4 } },
  { iso3: "TZA", iso2: "tz", ccn3: "834", name: "Tanzania", region: "Africa", subregion: "Eastern Africa", anchors: { 1960: 10.1, 1970: 13.6, 1980: 19.3, 1990: 26.2, 2000: 34.5, 2010: 45.1, 2020: 61.7, 2024: 68.6 } },
  { iso3: "ZAF", iso2: "za", ccn3: "710", name: "South Africa", region: "Africa", subregion: "Southern Africa", anchors: { 1960: 16.5, 1970: 22.4, 1980: 29.5, 1990: 39.9, 2000: 46.8, 2010: 51.8, 2020: 58.8, 2024: 61.0 } },
  { iso3: "ITA", iso2: "it", ccn3: "380", name: "Italy", region: "Europe", subregion: "Southern Europe", anchors: { 1960: 50.2, 1970: 53.8, 1980: 56.4, 1990: 56.7, 2000: 56.9, 2010: 59.3, 2020: 59.4, 2024: 58.9 } },
  { iso3: "KEN", iso2: "ke", ccn3: "404", name: "Kenya", region: "Africa", subregion: "Eastern Africa", anchors: { 1960: 7.8, 1970: 11.5, 1980: 16.2, 1990: 23.2, 2000: 30.9, 2010: 41.5, 2020: 51.9, 2024: 56.2 } },
  { iso3: "COL", iso2: "co", ccn3: "170", name: "Colombia", region: "Americas", subregion: "South America", anchors: { 1960: 15.7, 1970: 20.9, 1980: 26.2, 1990: 32.6, 2000: 39.2, 2010: 44.8, 2020: 50.9, 2024: 52.3 } },
  { iso3: "KOR", iso2: "kr", ccn3: "410", name: "South Korea", region: "Asia", subregion: "Eastern Asia", anchors: { 1960: 25.0, 1970: 32.2, 1980: 38.1, 1990: 42.9, 2000: 47.0, 2010: 49.6, 2020: 51.8, 2024: 51.7 } },
  { iso3: "ESP", iso2: "es", ccn3: "724", name: "Spain", region: "Europe", subregion: "Southern Europe", anchors: { 1960: 30.5, 1970: 33.8, 1980: 37.5, 1990: 38.9, 2000: 40.6, 2010: 46.6, 2020: 47.4, 2024: 48.6 } },
  { iso3: "ARG", iso2: "ar", ccn3: "032", name: "Argentina", region: "Americas", subregion: "South America", anchors: { 1960: 20.3, 1970: 23.8, 1980: 28.0, 1990: 32.6, 2000: 37.1, 2010: 40.8, 2020: 45.4, 2024: 46.0 } },
  { iso3: "CAN", iso2: "ca", ccn3: "124", name: "Canada", region: "Americas", subregion: "Northern America", anchors: { 1960: 17.9, 1970: 21.3, 1980: 24.5, 1990: 27.7, 2000: 30.7, 2010: 34.0, 2020: 38.0, 2024: 40.8 } },
  { iso3: "SAU", iso2: "sa", ccn3: "682", name: "Saudi Arabia", region: "Asia", subregion: "Western Asia", anchors: { 1960: 4.2, 1970: 6.1, 1980: 10.2, 1990: 16.0, 2000: 21.5, 2010: 29.4, 2020: 36.0, 2024: 37.5 } },
  { iso3: "POL", iso2: "pl", ccn3: "616", name: "Poland", region: "Europe", subregion: "Eastern Europe", anchors: { 1960: 29.6, 1970: 32.7, 1980: 35.6, 1990: 38.1, 2000: 38.3, 2010: 38.0, 2020: 37.9, 2024: 36.7 } },
  { iso3: "MYS", iso2: "my", ccn3: "458", name: "Malaysia", region: "Asia", subregion: "South-Eastern Asia", anchors: { 1960: 7.8, 1970: 10.3, 1980: 13.2, 1990: 17.5, 2000: 22.9, 2010: 28.7, 2020: 33.2, 2024: 34.6 } },
  { iso3: "NER", iso2: "ne", ccn3: "562", name: "Niger", region: "Africa", subregion: "Western Africa", anchors: { 1960: 3.5, 1970: 4.6, 1980: 6.1, 1990: 8.4, 2000: 11.6, 2010: 16.6, 2020: 24.3, 2024: 28.2 } },
  { iso3: "AUS", iso2: "au", ccn3: "036", name: "Australia", region: "Oceania", subregion: "Australia and New Zealand", anchors: { 1960: 10.3, 1970: 12.5, 1980: 14.7, 1990: 17.1, 2000: 19.0, 2010: 22.0, 2020: 25.7, 2024: 27.1 } },
  { iso3: "NZL", iso2: "nz", ccn3: "554", name: "New Zealand", region: "Oceania", subregion: "Australia and New Zealand", anchors: { 1960: 2.4, 1970: 2.8, 1980: 3.1, 1990: 3.3, 2000: 3.9, 2010: 4.4, 2020: 5.1, 2024: 5.3 } },
  { iso3: "SGP", iso2: "sg", ccn3: "702", name: "Singapore", region: "Asia", subregion: "South-Eastern Asia", anchors: { 1960: 1.6, 1970: 2.1, 1980: 2.4, 1990: 3.0, 2000: 4.0, 2010: 5.1, 2020: 5.7, 2024: 6.0 } },
];

function interpolatePopulation(anchors: Record<number, number>, year: number): number {
  if (anchors[year] !== undefined) {
    return anchors[year] * 1_000_000;
  }

  let lower = ANCHOR_YEARS[0];
  let upper = ANCHOR_YEARS[ANCHOR_YEARS.length - 1];

  for (let i = 0; i < ANCHOR_YEARS.length - 1; i += 1) {
    const start = ANCHOR_YEARS[i];
    const end = ANCHOR_YEARS[i + 1];
    if (year >= start && year <= end) {
      lower = start;
      upper = end;
      break;
    }
  }

  const startVal = anchors[lower];
  const endVal = anchors[upper];
  const ratio = (year - lower) / (upper - lower);
  const interpolated = startVal * Math.pow(endVal / startVal, ratio);

  return Math.round(interpolated * 1_000_000);
}

export function buildFallbackDataset(warningMessage: string): PopulationDataset {
  const minYear = 1960;
  const maxYear = 2024;
  const years: number[] = [];

  for (let y = minYear; y <= maxYear; y += 1) {
    years.push(y);
  }

  const recordsByYear: Record<string, CountryYearRecord[]> = {};
  const previousRanks = new Map<string, number>();
  const previousPops = new Map<string, number>();
  const latestMap = new Map<string, CountryYearRecord>();

  for (const year of years) {
    const rawList: Array<{
      seed: FallbackSeed;
      population: number;
      growthRate: number | null;
    }> = [];

    for (const seed of FALLBACK_SEEDS) {
      const population = interpolatePopulation(seed.anchors, year);
      const prevPop = previousPops.get(seed.iso3);
      let growthRate: number | null = null;

      if (prevPop && prevPop > 0) {
        growthRate = Number((((population - prevPop) / prevPop) * 100).toFixed(2));
      }

      rawList.push({ seed, population, growthRate });
    }

    rawList.sort((a, b) => b.population - a.population);

    const yearRecords: CountryYearRecord[] = rawList.map((entry, idx) => {
      const globalRank = idx + 1;
      const previousRank = previousRanks.get(entry.seed.iso3) ?? null;

      const record: CountryYearRecord = {
        iso3: entry.seed.iso3,
        ccn3: entry.seed.ccn3,
        name: entry.seed.name,
        flagSvg: `https://flagcdn.com/${entry.seed.iso2}.svg`,
        region: entry.seed.region,
        subregion: entry.seed.subregion,
        year,
        population: entry.population,
        growthRate: entry.growthRate,
        globalRank,
        previousRank,
      };

      previousRanks.set(entry.seed.iso3, globalRank);
      previousPops.set(entry.seed.iso3, entry.population);
      latestMap.set(entry.seed.iso3, record);

      return record;
    });

    recordsByYear[String(year)] = yearRecords;
  }

  const countries: CountrySummary[] = Array.from(latestMap.values())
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

  return {
    source: "fallback",
    updatedAt: new Date().toISOString(),
    warning: warningMessage,
    minYear,
    maxYear,
    years,
    countries,
    recordsByYear,
  };
}

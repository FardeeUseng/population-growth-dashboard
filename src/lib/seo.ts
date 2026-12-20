import type { Locale } from "@/lib/i18n/translations";

export const SITE_NAME = "POPULATION LABS";
export const THEME_COLOR = "#0B1120";

export const SITE_TITLE_EN =
  "POPULATION LABS — Global Population Growth Dashboard";
export const SITE_TITLE_TH =
  "POPULATION LABS — แดชบอร์ดวิเคราะห์การเติบโตประชากรโลก";

export const SITE_DESCRIPTION_EN =
  "Interactive global population growth dashboard (1960–2024) featuring a choropleth world map, animated top 10 bar chart race, historical country comparisons, and regional analytics powered by World Bank Open Data.";
export const SITE_DESCRIPTION_TH =
  "แดชบอร์ดวิเคราะห์การเติบโตประชากรโลกเชิงโต้ตอบ (1960–2024) พร้อมแผนที่โลก แผนภูมิแท่งแข่งขัน 10 อันดับ กราฟเปรียบเทียบย้อนหลัง และสัดส่วนรายภูมิภาค ข้อมูลสดจาก World Bank Open Data";

export const SITE_KEYWORDS = [
  "population dashboard",
  "global population growth",
  "world bank data",
  "SP.POP.TOTL",
  "SP.POP.GROW",
  "demographics visualization",
  "choropleth world map",
  "bar chart race",
  "Southeast Asia population",
  "แดชบอร์ดประชากรโลก",
  "สถิติประชากรโลก",
  "อัตราการเติบโตประชากร",
];

export function getSiteUrl(): string {
  const explicitUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicitUrl && explicitUrl.trim().length > 0) {
    return explicitUrl.trim().replace(/\/+$/, "");
  }

  const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (productionHost && productionHost.trim().length > 0) {
    return `https://${productionHost.trim().replace(/\/+$/, "")}`;
  }

  const vercelHost = process.env.VERCEL_URL;
  if (vercelHost && vercelHost.trim().length > 0) {
    return `https://${vercelHost.trim().replace(/\/+$/, "")}`;
  }

  return "http://localhost:3000";
}

export function getLocalizedMetadataCopy(
  locale: Locale,
  year: number | null
): { title: string; description: string; ogLocale: string } {
  const yearTag = year !== null ? ` (${year})` : "";

  if (locale === "th") {
    return {
      title: `POPULATION LABS${yearTag} — แดชบอร์ดวิเคราะห์การเติบโตประชากรโลก`,
      description: SITE_DESCRIPTION_TH,
      ogLocale: "th_TH",
    };
  }

  return {
    title: `POPULATION LABS${yearTag} — Global Population Growth Dashboard`,
    description: SITE_DESCRIPTION_EN,
    ogLocale: "en_US",
  };
}

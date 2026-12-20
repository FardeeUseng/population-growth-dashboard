import type { Locale } from "@/lib/i18n/translations";

export function formatCompactPopulation(
  value: number | null | undefined,
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "N/A";
  }

  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";

  if (abs >= 1_000_000_000) {
    return `${sign}${(abs / 1_000_000_000).toFixed(2)}B`;
  }

  if (abs >= 1_000_000) {
    return `${sign}${(abs / 1_000_000).toFixed(1)}M`;
  }

  if (abs >= 1_000) {
    return `${sign}${(abs / 1_000).toFixed(1)}K`;
  }

  return `${sign}${Math.round(abs).toLocaleString("en-US")}`;
}

export function formatHeroPopulation(
  value: number | null | undefined,
  locale: Locale = "en",
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "N/A";
  }

  if (value >= 1_000_000_000) {
    const unit = locale === "th" ? "พันล้าน" : "Billion";

    return `${(value / 1_000_000_000).toFixed(2)} ${unit}`;
  }

  if (value >= 1_000_000) {
    const unit = locale === "th" ? "ล้าน" : "Million";

    return `${(value / 1_000_000).toFixed(2)} ${unit}`;
  }

  return Math.round(value).toLocaleString("en-US");
}

export function formatTooltipPopulation(
  value: number | null | undefined,
  locale: Locale = "en",
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "N/A";
  }

  if (value >= 1_000_000_000) {
    const unit = locale === "th" ? "พันล้าน" : "Billion";

    return `${(value / 1_000_000_000).toFixed(3)} ${unit}`;
  }

  if (value >= 1_000_000) {
    const unit = locale === "th" ? "ล้าน" : "Million";

    return `${(value / 1_000_000).toFixed(2)} ${unit}`;
  }

  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1)}K`;
  }

  return Math.round(value).toLocaleString("en-US");
}

export function formatMillionsShort(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "N/A";
  }

  if (value >= 1_000_000) {
    const millions = value / 1_000_000;

    return `${millions.toLocaleString("en-US", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })}M`;
  }

  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1)}K`;
  }

  return Math.round(value).toLocaleString("en-US");
}

export function formatGrowthRate(
  value: number | null | undefined,
  decimals = 2,
  withSuffix = true,
  locale: Locale = "en",
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "N/A";
  }

  const fixed = value.toFixed(decimals);
  const numericRounded = Number.parseFloat(fixed);
  const normalizedFixed = numericRounded === 0 ? (0).toFixed(decimals) : fixed;
  const sign = numericRounded > 0 ? "+" : "";
  const formatted = `${sign}${normalizedFixed}%`;

  if (withSuffix) {
    const suffix = locale === "th" ? "ต่อปี" : "YoY";

    return `${formatted} ${suffix}`;
  }

  return formatted;
}

export function formatSignedDelta(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "N/A";
  }

  const sign = value > 0 ? "+" : "";
  return `${sign}${formatCompactPopulation(value)}`;
}

export function formatAxisPopulation(value: number): string {
  if (!Number.isFinite(value)) {
    return "0";
  }

  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(1)}B`;
  }

  if (value >= 1_000_000) {
    return `${Math.round(value / 1_000_000)}M`;
  }

  if (value >= 1_000) {
    return `${Math.round(value / 1_000)}K`;
  }

  return `${Math.round(value)}`;
}

export function formatUpdatedTimestamp(
  isoString: string,
  locale: Locale = "en",
): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    if (locale === "th") {
      return "ซิงค์ล่าสุด";
    }

    return "Recently synced";
  }

  const intlLocale = locale === "th" ? "th-TH-u-ca-gregory" : "en-US";

  return parsed.toLocaleDateString(intlLocale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

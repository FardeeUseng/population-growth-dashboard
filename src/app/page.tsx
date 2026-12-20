import { Suspense } from "react";

import type { Metadata } from "next";

import DashboardSkeleton from "@/components/DashboardSkeleton";
import PopulationDashboard from "@/components/PopulationDashboard";

import { normalizeLocale } from "@/lib/i18n/translations";
import { getLocalizedMetadataCopy, SITE_NAME } from "@/lib/seo";

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getFirstParam(value: string | string[] | undefined): string | null {
  if (typeof value === "string") {
    return value;
  }

  if (Array.isArray(value) && value.length > 0) {
    return value[0] ?? null;
  }

  return null;
}

export async function generateMetadata({
  searchParams,
}: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const locale = normalizeLocale(getFirstParam(params.lang));
  const yearRaw = getFirstParam(params.year);
  const parsedYear = yearRaw ? Number.parseInt(yearRaw, 10) : Number.NaN;
  const validYear =
    Number.isFinite(parsedYear) && parsedYear >= 1960 && parsedYear <= 2024
      ? parsedYear
      : null;

  const { title, description, ogLocale } = getLocalizedMetadataCopy(
    locale,
    validYear,
  );
  const canonicalUrl = locale === "th" ? "/?lang=th" : "/";

  return {
    title: {
      absolute: title,
    },
    description,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      url: canonicalUrl,
      title,
      description,
      locale: ogLocale,
      alternateLocale: [locale === "th" ? "en_US" : "th_TH"],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default function Page() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <PopulationDashboard />
    </Suspense>
  );
}

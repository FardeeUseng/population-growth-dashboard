import { NextResponse } from "next/server";

import { getPopulationDataset } from "@/lib/api/populationService";

export const revalidate = 86400;

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const yearParam = searchParams.get("year");
  const refreshParam = searchParams.get("refresh");
  const forceRefresh = refreshParam === "1" || refreshParam === "true";

  const dataset = await getPopulationDataset(forceRefresh);

  if (yearParam) {
    const parsedYear = Number.parseInt(yearParam, 10);
    if (!Number.isFinite(parsedYear)) {
      return NextResponse.json(
        { error: "Invalid year parameter" },
        { status: 400 },
      );
    }

    const yearRecords = dataset.recordsByYear[String(parsedYear)] ?? [];
    return NextResponse.json(
      {
        source: dataset.source,
        updatedAt: dataset.updatedAt,
        warning: dataset.warning,
        year: parsedYear,
        records: yearRecords,
      },
      {
        headers: {
          "Cache-Control":
            "public, s-maxage=86400, stale-while-revalidate=604800",
        },
      },
    );
  }

  return NextResponse.json(dataset, {
    headers: {
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}

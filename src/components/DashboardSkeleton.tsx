import React from "react";

import { cn } from "@/utils/cn";

export default function DashboardSkeleton() {
  return (
    <div
      className={cn(
        "min-h-screen bg-[#0B1120] text-slate-100 px-3 py-3",
        "sm:px-5 sm:py-4 lg:px-6",
      )}
    >
      <div className="mx-auto max-w-[1600px] space-y-3.5">
        {/* Top Navbar Skeleton */}
        <div
          className={cn(
            "h-[62px] rounded-2xl border border-slate-800/80 bg-[#111827]",
            "px-4 flex items-center justify-between gap-4",
          )}
        >
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl skeleton-shimmer" />
            <div className="space-y-1.5">
              <div className="h-4 w-36 rounded skeleton-shimmer" />
              <div className="h-2.5 w-44 rounded skeleton-shimmer" />
            </div>
          </div>
          <div className="hidden lg:flex items-center gap-2">
            <div className="h-8 w-80 rounded-full skeleton-shimmer" />
          </div>
          <div className="h-9 w-52 rounded-xl skeleton-shimmer" />
        </div>

        {/* Timeline Bar Skeleton */}
        <div
          className={cn(
            "h-[104px] rounded-2xl border border-slate-800/80",
            "bg-[#111827] p-4 space-y-4",
          )}
        >
          <div className="h-2.5 w-full rounded-full skeleton-shimmer" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-8 w-20 rounded-lg skeleton-shimmer" />
              <div className="h-8 w-14 rounded-lg skeleton-shimmer" />
              <div className="h-7 w-16 rounded skeleton-shimmer" />
            </div>
            <div className="h-8 w-44 rounded-lg skeleton-shimmer" />
          </div>
        </div>

        {/* KPI Cards Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={cn(
                "h-[108px] rounded-2xl border border-slate-800/80",
                "bg-[#111827] p-4 flex flex-col justify-between",
              )}
            >
              <div className="h-3 w-32 rounded skeleton-shimmer" />
              <div className="h-7 w-40 rounded skeleton-shimmer" />
              <div className="h-3 w-28 rounded skeleton-shimmer" />
            </div>
          ))}
        </div>

        {/* Main Visualization Row Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
          <div
            className={cn(
              "h-[420px] rounded-2xl border border-slate-800/80",
              "bg-[#111827] p-4 flex flex-col",
              "lg:col-span-7 xl:col-span-8",
            )}
          >
            <div className="h-4 w-56 rounded skeleton-shimmer mb-4" />
            <div className="flex-1 rounded-xl skeleton-shimmer" />
          </div>
          <div
            className={cn(
              "h-[420px] rounded-2xl border border-slate-800/80",
              "bg-[#111827] p-4 space-y-3",
              "lg:col-span-5 xl:col-span-4",
            )}
          >
            <div className="h-4 w-60 rounded skeleton-shimmer mb-2" />
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((idx) => (
              <div key={idx} className="h-7 w-full rounded skeleton-shimmer" />
            ))}
          </div>
        </div>

        {/* Bottom Row Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
          <div
            className={cn(
              "h-[310px] rounded-2xl border border-slate-800/80",
              "bg-[#111827] p-4",
              "lg:col-span-7 xl:col-span-8",
            )}
          >
            <div className="h-4 w-64 rounded skeleton-shimmer mb-4" />
            <div className="h-[225px] w-full rounded-xl skeleton-shimmer" />
          </div>
          <div
            className={cn(
              "h-[310px] rounded-2xl border border-slate-800/80",
              "bg-[#111827] p-4",
              "lg:col-span-5 xl:col-span-4",
            )}
          >
            <div className="h-4 w-56 rounded skeleton-shimmer mb-4" />
            <div className="h-[225px] w-full rounded-xl skeleton-shimmer" />
          </div>
        </div>
      </div>
    </div>
  );
}

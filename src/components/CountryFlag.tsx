"use client";

import Image from "next/image";
import React, { useState } from "react";

import { cn } from "@/utils/cn";

interface CountryFlagProps {
  src: string;
  name: string;
  iso3: string;
  className?: string;
}

export default function CountryFlag({
  src,
  name,
  iso3,
  className,
}: CountryFlagProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span
        className={cn(
          "w-5 h-3.5 inline-flex shrink-0 items-center justify-center",
          "rounded-[2px] text-[8px] font-semibold uppercase border",
          "text-slate-200 bg-slate-700/80 border-slate-600/60",
          className,
        )}
        title={name}
      >
        {iso3.slice(0, 2)}
      </span>
    );
  }

  return (
    <Image
      src={src}
      alt={`${name} flag`}
      width={24}
      height={16}
      unoptimized
      loading="lazy"
      decoding="async"
      onError={() => {
        setFailed(true);
      }}
      className={cn(
        "w-5 h-3.5 inline-block shrink-0 rounded-[2px]",
        "object-cover ring-1 ring-white/10",
        className,
      )}
    />
  );
}

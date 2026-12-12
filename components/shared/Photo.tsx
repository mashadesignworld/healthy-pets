"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils/cn";

type Props = {
  src?: string;
  alt: string;
  sizes: string;
  className?: string;
  fit?: "cover" | "contain";
  tone?: "dark" | "light" | "none";
  /** Extra classes for the <img>, e.g. object-[50%_20%] to move the crop. */
  imageClassName?: string;
  imageStyle?: React.CSSProperties;
  /** Shown while no photo exists (or it fails to load). Pass an <AppIcon /> element. */
  fallback?: React.ReactNode;
  priority?: boolean;
};

/** next/image with a branded placeholder when the file is missing. The parent must set the size (e.g. aspect-[4/3]). */
export function Photo({ src, alt, sizes, className, fit = "cover", tone = "dark", imageClassName, imageStyle, fallback, priority }: Props) {
  const [failed, setFailed] = useState(false);
  const light = tone === "light";
  return (
    <div className={cn("relative overflow-hidden", tone === "none" ? "" : light ? "bg-soft" : "bg-gradient-to-br from-brand-700 to-brand", className)}>
      {fallback && (
        <div className={cn("absolute inset-0 grid place-items-center [&>svg]:size-12", light ? "text-brand/25" : "text-white/30")}>
          {fallback}
        </div>
      )}
      {src && !failed && (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          style={imageStyle}
          onError={() => setFailed(true)}
          className={cn(fit === "contain" ? "object-contain p-4" : "object-cover", imageClassName)}
        />
      )}
    </div>
  );
}

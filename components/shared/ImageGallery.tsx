"use client";

import { useState } from "react";
import { cn } from "@/lib/utils/cn";
import type { GalleryImage } from "@/types/catalogue";
import { Photo } from "./Photo";

/** Large image with clickable thumbnails. Shows a branded placeholder when there are no photos yet. */
export function ImageGallery({ images, fit = "cover", fallback }: { images: GalleryImage[]; fit?: "cover" | "contain"; fallback?: React.ReactNode }) {
  const [index, setIndex] = useState(0);
  const current = images[index];
  return (
    <div>
      <Photo
        src={current?.url}
        alt={current?.alt ?? ""}
        sizes="(min-width: 1024px) 50vw, 100vw"
        fit={fit}
        tone={fit === "contain" ? "light" : "dark"}
        priority
        fallback={fallback}
        className="aspect-[4/3] rounded-2xl shadow-card"
      />
      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-6" aria-label="Photos">
          {images.map((img, i) => (
            <li key={img.url}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === index}
                className={cn("block w-full overflow-hidden rounded-lg border-2", i === index ? "border-brand" : "border-transparent opacity-80 hover:opacity-100")}
              >
                <Photo src={img.url} alt="" sizes="120px" fit={fit} tone={fit === "contain" ? "light" : "dark"} className="aspect-square" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

const AUTOPLAY_MS = 6000;

export interface HeroImage {
  url: string;
  caption: string;
}

/** Một ảnh thì đứng yên; nhiều ảnh thì tự chuyển, vuốt hoặc bấm mũi tên được. */
export function HeroImages({ images }: { images: HeroImage[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = images.length;

  const goTo = (next: number) => {
    const track = trackRef.current;
    if (track) track.scrollTo({ left: ((next + count) % count) * track.clientWidth, behavior: "smooth" });
  };

  useEffect(() => {
    if (count < 2 || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => goTo(index + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  });

  return (
    <div
      className="relative overflow-hidden rounded-xl border border-gray-700 bg-gray-800"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        ref={trackRef}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((image, i) => (
          <figure key={image.url} className="w-full shrink-0 snap-center">
            <Image
              src={image.url}
              alt={image.caption || "Học viên du học Hàn Quốc AMK"}
              width={640}
              height={420}
              sizes="(min-width: 1024px) 480px, 100vw"
              className="h-64 w-full object-cover sm:h-72"
              priority={i === 0}
            />
            <figcaption className="min-h-10 bg-gray-900/90 px-4 py-3 text-xs text-gray-300">{image.caption}</figcaption>
          </figure>
        ))}
      </div>
      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="Ảnh trước"
            onClick={() => goTo(index - 1)}
            className="absolute left-2 top-28 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Ảnh sau"
            onClick={() => goTo(index + 1)}
            className="absolute right-2 top-28 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <p className="absolute right-3 top-3 rounded-full bg-black/50 px-2.5 py-1 text-xs font-semibold text-white">
            {index + 1}/{count}
          </p>
        </>
      )}
    </div>
  );
}

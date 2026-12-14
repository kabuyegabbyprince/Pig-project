"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ImageIcon,
  Maximize2,
  Pause,
  Play,
  X,
} from "lucide-react";
import type { PublicGalleryPhoto } from "./public-data";

function normalizeImageKey(url: string): string {
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed);
    return `${parsed.origin}${decodeURIComponent(parsed.pathname)}`.toLowerCase();
  } catch {
    return decodeURIComponent(trimmed).toLowerCase();
  }
}

export default function ContinuousGallery({
  photos,
}: {
  photos: PublicGalleryPhoto[];
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [isPaused, setIsPaused] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const uniquePhotos = useMemo(() => {
    const seen = new Set<string>();
    return photos.filter((p) => {
      const url = p.imageUrl?.trim();
      if (!url) return false;
      const key = normalizeImageKey(url);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [photos]);

  const categories = useMemo(() => {
    return Array.from(
      new Set(uniquePhotos.map((p) => p.category).filter(Boolean) as string[])
    ).sort();
  }, [uniquePhotos]);

  const visiblePhotos = useMemo(() => {
    if (selectedCategory === "All") return uniquePhotos;
    return uniquePhotos.filter((p) => p.category === selectedCategory);
  }, [uniquePhotos, selectedCategory]);

  const activeLightbox =
    lightboxIndex !== null && visiblePhotos[lightboxIndex]
      ? visiblePhotos[lightboxIndex]
      : null;

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
      } else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null || visiblePhotos.length === 0
            ? null
            : (prev + 1) % visiblePhotos.length
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null || visiblePhotos.length === 0
            ? null
            : (prev - 1 + visiblePhotos.length) % visiblePhotos.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, visiblePhotos.length]);

  const formatDate = (val: string | null) => {
    if (!val) return null;
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return null;
    return d.toLocaleDateString("en-GB", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (uniquePhotos.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-200 bg-white p-10 text-center text-sm text-[#71717A]">
        Field photographs will appear here as soon as gallery updates are published.
      </div>
    );
  }

  // Duplicate list when >= 3 items for seamless CSS continuous marquee
  const useMarqueeLoop = visiblePhotos.length >= 3;
  const loopItems = useMarqueeLoop ? [...visiblePhotos, ...visiblePhotos] : visiblePhotos;

  const stepManualScroll = (direction: "prev" | "next") => {
    setIsPaused(true);
    if (scrollContainerRef.current) {
      const offset = direction === "next" ? 360 : -360;
      scrollContainerRef.current.scrollBy({ left: offset, behavior: "smooth" });
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls & Category Filter */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {["All", ...categories].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                setLightboxIndex(null);
              }}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[#101827] text-white"
                  : "border border-[#E2E8F0] bg-white text-[#101827] hover:border-[#FF8A00]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {useMarqueeLoop && (
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? "Resume auto-scrolling gallery" : "Pause auto-scrolling gallery"}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#101827] hover:bg-[#F1F5F9] cursor-pointer"
            >
              {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              <span>{isPaused ? "Play" : "Pause"}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => stepManualScroll("prev")}
            aria-label="Scroll gallery left"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#101827] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => stepManualScroll("next")}
            aria-label="Scroll gallery right"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#101827] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Continuous Marquee Track */}
      <div
        ref={scrollContainerRef}
        className={`ppr-marquee-viewport ${isPaused ? "overflow-x-auto" : ""}`}
      >
        <div
          className={useMarqueeLoop ? "ppr-marquee-track" : "grid gap-5 sm:grid-cols-2 lg:grid-cols-3"}
          data-paused={isPaused ? "true" : "false"}
        >
          {loopItems.map((photo, loopIdx) => {
            const realIndex = loopIdx % visiblePhotos.length;
            const broken = Boolean(failedImages[photo.id]);
            const dateLabel = formatDate(photo.photoDate);

            return (
              <button
                key={`${photo.id}-${loopIdx}`}
                type="button"
                onClick={() => setLightboxIndex(realIndex)}
                className={`group text-left overflow-hidden rounded-xl border border-[#E2E8F0] bg-white transition-all hover:border-[#FF8A00] cursor-pointer ${
                  useMarqueeLoop ? "w-[280px] sm:w-[320px] shrink-0" : "w-full"
                }`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F1F5F9]">
                  {broken ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-[#64748B]">
                      <ImageIcon className="h-7 w-7" />
                      <span className="text-xs">Photo unavailable</span>
                    </div>
                  ) : (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.imageUrl}
                        alt={photo.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [photo.id]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/95 text-[#101827] opacity-0 shadow-xs transition-opacity duration-200 group-hover:opacity-100">
                        <Maximize2 className="h-4 w-4" />
                      </span>
                    </>
                  )}
                </div>

                <div className="p-4">
                  <div className="text-xs font-medium text-[#475569] truncate">
                    {[photo.category || "Field Photo", photo.location, dateLabel]
                      .filter(Boolean)
                      .join(" · ")}
                  </div>
                  <div className="mt-1 text-sm font-semibold text-[#101827] truncate group-hover:text-[#B85400]">
                    {photo.title}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeLightbox && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/90 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-xl border border-zinc-700 bg-white shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close photograph viewer"
              onClick={() => setLightboxIndex(null)}
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#18181B] shadow-sm hover:bg-zinc-100 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative flex max-h-[72vh] min-h-[260px] items-center justify-center bg-[#18181B]">
              {failedImages[activeLightbox.id] ? (
                <div className="flex h-64 w-full flex-col items-center justify-center gap-2 text-zinc-400">
                  <ImageIcon className="h-10 w-10" />
                  <span className="text-xs">Field photograph unavailable</span>
                </div>
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={activeLightbox.imageUrl}
                  alt={activeLightbox.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[72vh] w-full object-contain"
                />
              )}

              {visiblePhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photograph"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null
                          ? 0
                          : (prev - 1 + visiblePhotos.length) % visiblePhotos.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-lg bg-white/90 text-[#18181B] shadow-sm hover:bg-white cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photograph"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null ? 0 : (prev + 1) % visiblePhotos.length
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-lg bg-white/90 text-[#18181B] shadow-sm hover:bg-white cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="border-t border-zinc-200 bg-white p-5 sm:p-6">
              <div className="text-xs font-medium text-[#71717A]">
                {[
                  activeLightbox.category,
                  activeLightbox.location,
                  formatDate(activeLightbox.photoDate),
                  activeLightbox.photographer ? `By ${activeLightbox.photographer}` : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </div>
              <h4 className="mt-1 text-base font-semibold text-[#18181B]">
                {activeLightbox.title}
              </h4>
              {activeLightbox.description && (
                <p className="mt-2 text-sm leading-relaxed text-[#3F3F46]">
                  {activeLightbox.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

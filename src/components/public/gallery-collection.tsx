"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ImageIcon, X } from "lucide-react";

type GalleryItem = {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string;
  category: string | null;
  location: string | null;
  photoDate: Date | string | null;
  photographer: string | null;
};

function normalizeImageKey(url: string): string {
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed);
    return `${parsed.origin}${decodeURIComponent(parsed.pathname)}`.toLowerCase();
  } catch {
    return decodeURIComponent(trimmed).toLowerCase();
  }
}

export default function GalleryCollection({
  items,
}: {
  items: GalleryItem[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const visibleItems = useMemo(() => {
    const seen = new Set<string>();
    return items.filter((item) => {
      const url = item.imageUrl?.trim();
      if (!url) return false;
      if (/LYNARTSTUDIO\._8_a86930a1/i.test(url)) return false;
      const key = normalizeImageKey(url);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [items]);

  const safeIndex =
    visibleItems.length === 0 ? 0 : Math.min(activeIndex, visibleItems.length - 1);
  const currentItem = visibleItems[safeIndex] ?? null;

  const goPrev = useCallback(() => {
    if (visibleItems.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + visibleItems.length) % visibleItems.length);
  }, [visibleItems.length]);

  const goNext = useCallback(() => {
    if (visibleItems.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % visibleItems.length);
  }, [visibleItems.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (event.key === "Escape") {
        setLightboxOpen(false);
      } else if (event.key === "ArrowRight") {
        goNext();
      } else if (event.key === "ArrowLeft") {
        goPrev();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, goNext, goPrev]);

  return (
    <div>
      {visibleItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#C7D4CC] dark:border-[#34403A] bg-white dark:bg-[#1D2421] p-10 text-center text-black dark:text-[#D1D8D3]">
          No gallery photographs are available right now.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item, idx) => {
            const isBroken = Boolean(failedImages[item.id]);
            return (
              <button
                key={item.id}
                type="button"
                aria-label={`View photograph ${idx + 1}`}
                onClick={() => {
                  setActiveIndex(idx);
                  setLightboxOpen(true);
                }}
                className="group relative block aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#ECEFEF] dark:bg-[#252E2A] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1F7A4D]"
              >
                {isBroken ? (
                  <div className="flex h-full w-full items-center justify-center text-[#5C6961] dark:text-[#C4CEC8]">
                    <ImageIcon className="h-8 w-8" />
                  </div>
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={item.imageUrl}
                    alt={item.title || `Pig Project Rwanda gallery photo ${idx + 1}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                    }
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox Modal (Pictures Only) */}
      {lightboxOpen && currentItem && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="keep-dark relative w-full max-w-5xl overflow-hidden rounded-xl border border-[#34403A] bg-[#161A18] shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close photograph viewer"
              onClick={() => setLightboxOpen(false)}
              className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-lg bg-[#1D2421]/90 border border-[#34403A] text-white hover:border-[#86EFAC] transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative flex max-h-[85vh] min-h-[280px] items-center justify-center bg-[#111513] p-3 sm:p-4">
              {failedImages[currentItem.id] ? (
                <div className="flex h-64 w-full items-center justify-center text-[#D1D8D3]">
                  <ImageIcon className="h-10 w-10" />
                </div>
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={currentItem.imageUrl}
                  alt={currentItem.title || "Pig Project Rwanda field photograph"}
                  referrerPolicy="no-referrer"
                  className="max-h-[80vh] w-full object-contain"
                />
              )}
              {visibleItems.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photograph"
                    onClick={goPrev}
                    className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-lg bg-[#1D2421]/90 border border-[#34403A] text-white hover:border-[#86EFAC] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photograph"
                    onClick={goNext}
                    className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-lg bg-[#1D2421]/90 border border-[#34403A] text-white hover:border-[#86EFAC] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

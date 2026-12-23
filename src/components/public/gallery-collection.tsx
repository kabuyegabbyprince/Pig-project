"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ImageIcon, Maximize2, X } from "lucide-react";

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
  categories,
}: {
  items: GalleryItem[];
  categories: string[];
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const uniqueItems = useMemo(() => {
    const seen = new Set<string>();
    return items.filter((item) => {
      const url = item.imageUrl?.trim();
      if (!url) return false;
      const key = normalizeImageKey(url);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [items]);

  const visibleItems = useMemo(() => {
    if (selectedCategory === "All") return uniqueItems;
    return uniqueItems.filter((item) => item.category === selectedCategory);
  }, [uniqueItems, selectedCategory]);

  const selectedItem =
    selectedIndex !== null && visibleItems[selectedIndex]
      ? visibleItems[selectedIndex]
      : null;

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedIndex(null);
      } else if (event.key === "ArrowRight") {
        setSelectedIndex((prev) =>
          prev === null || visibleItems.length === 0
            ? null
            : (prev + 1) % visibleItems.length
        );
      } else if (event.key === "ArrowLeft") {
        setSelectedIndex((prev) =>
          prev === null || visibleItems.length === 0
            ? null
            : (prev - 1 + visibleItems.length) % visibleItems.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedIndex, visibleItems.length]);

  const formatDate = (photoDate: Date | string | null) => {
    if (!photoDate) return null;
    const date = new Date(photoDate);
    if (Number.isNaN(date.getTime())) return null;
    return date.toLocaleDateString("en-GB", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <>
      {categories.length > 0 && (
        <div className="mb-8 flex flex-wrap items-center gap-2">
          {["All", ...categories].map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => {
                setSelectedCategory(category);
                setSelectedIndex(null);
              }}
              className={`whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                selectedCategory === category
                  ? "bg-[#F68211] text-[#0B121E] isoko-hover-glow"
                  : "border border-[#253752] bg-[#101A2B] text-[#9BAAC0] hover:border-[#F68211] hover:text-white"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      {visibleItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#253752] bg-[#101A2B] p-10 text-center text-[#9BAAC0]">
          No gallery photographs are available in this category right now.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item, idx) => {
            const formattedDate = formatDate(item.photoDate);
            const hasMetadata = Boolean(
              item.title || item.category || item.location || formattedDate || item.description
            );
            const isBroken = Boolean(failedImages[item.id]);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-label={`View photograph: ${item.title}`}
                className="isoko-hover-lift group overflow-hidden rounded-xl border border-[#253752] bg-[#101A2B] text-left transition-all hover:border-[#F68211]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F68211] cursor-pointer"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#162338]">
                  {isBroken ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#162338] text-[#9BAAC0]">
                      <ImageIcon className="h-8 w-8" />
                      <span className="text-xs font-semibold text-[#DCE4F0]">
                        Image is unavailable
                      </span>
                    </div>
                  ) : (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imageUrl}
                        alt={item.title || "Pig Project Rwanda field photograph"}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B121E]/70 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
                      <span className="pointer-events-none absolute bottom-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B121E]/90 border border-[#253752] text-white opacity-0 shadow-xs transition-opacity duration-200 group-hover:opacity-100">
                        <Maximize2 className="h-4 w-4" />
                      </span>
                    </>
                  )}
                </div>

                {hasMetadata && (
                  <div className="p-4 sm:p-5">
                    {(item.category || item.location || formattedDate) && (
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#9BAAC0]">
                        {item.category && (
                          <span className="font-semibold text-[#FFB347]">
                            {item.category}
                          </span>
                        )}
                        {item.category && (item.location || formattedDate) && (
                          <span aria-hidden="true">&middot;</span>
                        )}
                        {item.location && <span>{item.location}</span>}
                        {item.location && formattedDate && (
                          <span aria-hidden="true">&middot;</span>
                        )}
                        {formattedDate && <span>{formattedDate}</span>}
                      </div>
                    )}
                    {item.title && (
                      <h3 className="mt-1.5 text-sm font-semibold text-white group-hover:text-[#F68211] transition-colors">
                        {item.title}
                      </h3>
                    )}
                    {item.description && (
                      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#9BAAC0]">
                        {item.description}
                      </p>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}

      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-xl border border-[#253752] bg-[#101A2B] shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close photograph viewer"
              onClick={() => setSelectedIndex(null)}
              className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-lg bg-[#101A2B]/90 border border-[#253752] text-white shadow-sm hover:border-[#F68211] transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative flex max-h-[75vh] min-h-[260px] items-center justify-center bg-[#0B121E]">
              {failedImages[selectedItem.id] ? (
                <div className="flex h-64 w-full flex-col items-center justify-center gap-2 text-[#9BAAC0]">
                  <ImageIcon className="h-10 w-10" />
                  <span className="text-xs font-semibold">
                    Image is unavailable
                  </span>
                </div>
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={selectedItem.imageUrl}
                  alt={selectedItem.title || "Pig Project Rwanda field photograph"}
                  referrerPolicy="no-referrer"
                  className="max-h-[75vh] w-full object-contain"
                />
              )}

              {visibleItems.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photograph"
                    onClick={() =>
                      setSelectedIndex((prev) =>
                        prev === null
                          ? 0
                          : (prev - 1 + visibleItems.length) % visibleItems.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-lg bg-[#101A2B]/90 border border-[#253752] text-white shadow-sm hover:border-[#F68211] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photograph"
                    onClick={() =>
                      setSelectedIndex((prev) =>
                        prev === null ? 0 : (prev + 1) % visibleItems.length
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-lg bg-[#101A2B]/90 border border-[#253752] text-white shadow-sm hover:border-[#F68211] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="border-t border-[#253752] bg-[#101A2B] p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#9BAAC0]">
                {selectedItem.category && (
                  <span className="font-semibold text-[#FFB347]">
                    {selectedItem.category}
                  </span>
                )}
                {selectedItem.location && (
                  <>
                    {selectedItem.category && <span aria-hidden="true">&middot;</span>}
                    <span>{selectedItem.location}</span>
                  </>
                )}
                {formatDate(selectedItem.photoDate) && (
                  <>
                    {(selectedItem.category || selectedItem.location) && (
                      <span aria-hidden="true">&middot;</span>
                    )}
                    <span>{formatDate(selectedItem.photoDate)}</span>
                  </>
                )}
                {selectedItem.photographer && (
                  <>
                    {(selectedItem.category ||
                      selectedItem.location ||
                      selectedItem.photoDate) && <span aria-hidden="true">&middot;</span>}
                    <span>Source: {selectedItem.photographer}</span>
                  </>
                )}
              </div>
              {selectedItem.title && (
                <h3 className="font-isoko-display mt-1.5 text-base font-semibold text-white">
                  {selectedItem.title}
                </h3>
              )}
              {selectedItem.description && (
                <p className="mt-2 text-sm leading-relaxed text-[#9BAAC0]">
                  {selectedItem.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

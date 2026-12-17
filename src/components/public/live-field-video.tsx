"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  X,
} from "lucide-react";
import { ImageUnavailableCard } from "./ImageUnavailableCard";

export type LiveVideoSlide = {
  imageUrl: string;
  title: string;
  location: string | null;
  caption?: string;
};

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

const SCENE_DURATION_MS = 5000;

export default function LiveFieldVideo({
  slides,
  totalFamilies,
  totalPigsDistributed,
}: {
  slides: LiveVideoSlide[];
  totalFamilies: number;
  totalPigsDistributed: number;
}) {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const safeSlides: LiveVideoSlide[] = [];
  const seenUrls = new Set<string>();
  for (const s of slides) {
    const key = s.imageUrl.trim().split("?")[0].toLowerCase();
    if (!key || seenUrls.has(key)) continue;
    seenUrls.add(key);
    safeSlides.push(s);
  }

  const [currentIndex, setCurrentIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<number, boolean>>({});
  const [progress, setProgress] = useState(0);

  const isPlaying = !userPaused && !prefersReducedMotion;

  useEffect(() => {
    if (!isPlaying || safeSlides.length === 0) return;

    const start = Date.now();
    const tick = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, (elapsed / SCENE_DURATION_MS) * 100);
      setProgress(pct);
      if (elapsed >= SCENE_DURATION_MS) {
        setCurrentIndex((prev) => (prev + 1) % safeSlides.length);
      }
    }, 80);

    return () => window.clearInterval(tick);
  }, [isPlaying, currentIndex, safeSlides.length]);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isFullscreen]);

  const activeSlide = safeSlides[currentIndex] || safeSlides[0] || null;

  const handlePrev = () => {
    if (safeSlides.length <= 1) return;
    setProgress(0);
    setCurrentIndex((prev) => (prev - 1 + safeSlides.length) % safeSlides.length);
  };

  const handleNext = () => {
    if (safeSlides.length <= 1) return;
    setProgress(0);
    setCurrentIndex((prev) => (prev + 1) % safeSlides.length);
  };

  const renderPlayerBody = (tall?: boolean) => (
    <div
      className={`relative overflow-hidden bg-[#101827] ${
        tall ? "aspect-[16/9] w-full" : "aspect-[16/10] w-full"
      }`}
    >
      {safeSlides.length === 0 ? (
        <ImageUnavailableCard
          variant="dark"
          className="h-full w-full border-0 rounded-none"
          label="Field storage reel"
        />
      ) : (
        safeSlides.map((slide, idx) => {
          const isActive = idx === currentIndex;
          const broken = Boolean(brokenImages[idx]);
          return (
            <div
              key={`${slide.imageUrl}-${idx}`}
              className={`absolute inset-0 transition-opacity duration-700 ${
                isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              {broken ? (
                <ImageUnavailableCard
                  variant="dark"
                  className="h-full w-full border-0 rounded-none"
                  label={slide.title}
                />
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={slide.imageUrl}
                  alt={slide.title}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setBrokenImages((prev) => ({ ...prev, [idx]: true }))
                  }
                  className={`h-full w-full object-cover ${
                    isActive && isPlaying ? "ppr-kenburns-active" : ""
                  }`}
                />
              )}
            </div>
          );
        })
      )}

      {safeSlides.length > 0 && activeSlide && (
        <>
          {/* Balanced Contrast Scrim */}
          <div
            className="pointer-events-none absolute inset-0 z-20"
            style={{
              background:
                "linear-gradient(180deg, rgba(16,24,39,0.42) 0%, rgba(16,24,39,0.06) 45%, rgba(16,24,39,0.88) 100%)",
            }}
          />

          {/* Minimal Top Bar */}
          <div className="absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-3 p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-white/90 tabular-nums">
              Field Reel &middot; {totalFamilies.toLocaleString()} Families &middot;{" "}
              {totalPigsDistributed.toLocaleString()} Pigs
            </span>

            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-[#FF8A00] tabular-nums">
                {String(currentIndex + 1).padStart(2, "0")} /{" "}
                {String(safeSlides.length).padStart(2, "0")}
              </span>
              {!tall && (
                <button
                  type="button"
                  onClick={() => setIsFullscreen(true)}
                  aria-label="Expand video viewer"
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-black/35 text-white hover:bg-black/60 transition-colors cursor-pointer"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Bottom Caption + Clean Scrubber + Minimal Controls */}
          <div className="absolute inset-x-0 bottom-0 z-30 p-4 sm:p-5 space-y-3">
            <div className="flex items-end justify-between gap-4">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#FF8A00]">
                  {activeSlide.location || "Rwanda"}
                </div>
                <h3 className="mt-0.5 text-sm sm:text-base font-semibold text-white truncate">
                  {activeSlide.title}
                </h3>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous scene"
                  className="flex h-8 w-8 items-center justify-center rounded-md bg-white/15 text-white hover:bg-white/25 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setUserPaused((p) => !p)}
                  aria-label={isPlaying ? "Pause field video" : "Play field video"}
                  className="flex h-8 w-8 items-center justify-center rounded-md bg-[#FF8A00] text-[#101827] hover:bg-[#E67600] transition-colors cursor-pointer"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next scene"
                  className="flex h-8 w-8 items-center justify-center rounded-md bg-white/15 text-white hover:bg-white/25 transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="h-1 w-full overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-[#FF8A00] transition-all duration-100"
                style={{ width: `${isPlaying ? progress : 100}%` }}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#101827] shadow-sm">
        {renderPlayerBody(false)}
      </div>

      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsFullscreen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-700 bg-[#101827] shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setIsFullscreen(false)}
              aria-label="Close video modal"
              className="absolute right-3 top-3 z-40 flex h-9 w-9 items-center justify-center rounded-lg bg-white text-slate-900 shadow-sm hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            {renderPlayerBody(true)}
          </div>
        </div>
      )}
    </>
  );
}

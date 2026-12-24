"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface BackgroundSlide {
  type?: "video" | "image";
  src: string;
  fallbackSrc?: string;
  poster?: string;
  alt: string;
  objectPosition: string;
  motionClass: string;
  durationMs?: number;
}

const IMAGE_SLIDE_INTERVAL_MS = 5500;
const VIDEO_FALLBACK_DURATION_MS = 9000;

const DEFAULT_BACKGROUND_SLIDES: BackgroundSlide[] = [
  {
    type: "video",
    src: "/assets/hero-video-web.mp4",
    poster: "/assets/hero-video-poster.jpg",
    alt: "Healthy pig walking in warm sunlight beside a wooden farm pen",
    objectPosition: "50% 42%",
    motionClass: "",
    durationMs: VIDEO_FALLBACK_DURATION_MS,
  },
  {
    type: "image",
    src: "/assets/aistudio/DONE._2_a7a4ec79.jpg",
    alt: "Tagged starter pigs ready for cooperative distribution in Rwanda",
    objectPosition: "50% 48%",
    motionClass: "ppr-kb-0",
    durationMs: IMAGE_SLIDE_INTERVAL_MS,
  },
  {
    type: "image",
    src: "/assets/aistudio/LYNARTSTUDIO_28_52219388.jpg",
    alt: "Pig Project Rwanda cooperative families gathered together outdoors",
    objectPosition: "50% 44%",
    motionClass: "ppr-kb-1",
    durationMs: IMAGE_SLIDE_INTERVAL_MS,
  },
  {
    type: "image",
    src: "/assets/aistudio/LYNARTSTUDIO_24_0b71f65e.jpg",
    alt: "Cooperative member engaged during a Pig Project Rwanda training session",
    objectPosition: "50% 24%",
    motionClass: "ppr-kb-3",
    durationMs: IMAGE_SLIDE_INTERVAL_MS,
  },
];

export default function HeroBackgroundSlideshow({
  variant = "hero",
  slides = DEFAULT_BACKGROUND_SLIDES,
  showControls = false,
  scrimMode = "dark",
}: {
  variant?: "hero" | "ambient";
  slides?: BackgroundSlide[];
  showControls?: boolean;
  scrimMode?: "dark" | "editorial-left";
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [videoDurations, setVideoDurations] = useState<Record<string, number>>(
    {},
  );
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  const activeSlide = slides[activeIndex] ?? slides[0];
  const isActiveVideo = activeSlide?.type === "video";
  const activeDurationMs = isActiveVideo
    ? (videoDurations[activeSlide.src] ??
      activeSlide.durationMs ??
      VIDEO_FALLBACK_DURATION_MS)
    : (activeSlide?.durationMs ?? IMAGE_SLIDE_INTERVAL_MS);

  const advanceSlide = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1) return;
    // For video slides, onEnded advances immediately; keep a safety timeout so blocked autoplay never stalls.
    const delayMs = isActiveVideo ? activeDurationMs + 1500 : activeDurationMs;
    const id = window.setTimeout(advanceSlide, delayMs);
    return () => window.clearTimeout(id);
  }, [activeIndex, activeDurationMs, advanceSlide, isActiveVideo, slides.length]);

  useEffect(() => {
    const pauseTimers: number[] = [];
    slides.forEach((slide, idx) => {
      if (slide.type !== "video") return;
      const el = videoRefs.current[slide.src];
      if (!el) return;

      if (idx === activeIndex) {
        el.muted = true;
        try {
          el.currentTime = 0;
        } catch {
          // Ignore seek errors before metadata finishes loading.
        }
        const playPromise = el.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {});
        }
      } else {
        // Pause after the 1.6s opacity crossfade finishes so the video never freezes mid-fade.
        const timer = window.setTimeout(() => {
          el.pause();
        }, 1650);
        pauseTimers.push(timer);
      }
    });

    return () => {
      pauseTimers.forEach((t) => window.clearTimeout(t));
    };
  }, [activeIndex, slides]);

  const isAmbient = variant === "ambient";
  const activeOpacity = isAmbient ? "opacity-[0.72]" : "opacity-100";

  return (
    <div
      aria-hidden={!showControls ? true : undefined}
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Video-First + Rotating Ken Burns Photo Layers */}
      {slides.map((slide, idx) => {
        const isActive = idx === activeIndex;
        const isVideo = slide.type === "video";
        return (
          <div
            key={slide.src}
            className={`absolute inset-0 transition-opacity duration-[1600ms] ease-in-out ${
              isActive ? activeOpacity : "opacity-0"
            }`}
          >
            {isVideo ? (
              <video
                ref={(node) => {
                  videoRefs.current[slide.src] = node;
                }}
                poster={slide.poster}
                aria-label={slide.alt}
                autoPlay
                muted
                playsInline
                preload="auto"
                onLoadedMetadata={(e) => {
                  const durationSec = e.currentTarget.duration;
                  if (Number.isFinite(durationSec) && durationSec > 0) {
                    setVideoDurations((prev) => ({
                      ...prev,
                      [slide.src]: Math.round(durationSec * 1000),
                    }));
                  }
                }}
                onEnded={() => {
                  if (idx === activeIndex && slides.length > 1) {
                    advanceSlide();
                  }
                }}
                style={{ objectPosition: slide.objectPosition }}
                className="h-full w-full object-cover select-none"
              >
                <source src={slide.src} type="video/mp4" />
                {slide.fallbackSrc && (
                  <source src={slide.fallbackSrc} type="video/mp4" />
                )}
              </video>
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={slide.src}
                alt={slide.alt}
                loading={idx <= 1 ? "eager" : "lazy"}
                decoding="async"
                style={{ objectPosition: slide.objectPosition }}
                className={`h-full w-full object-cover select-none ${slide.motionClass}`}
              />
            )}
          </div>
        );
      })}

      {/* Scrim Layer */}
      {scrimMode === "editorial-left" ? (
        <>
          {/* Light Mode: Crisp bright-white left wash fading smoothly to clear scenic field photography on the right */}
          <div
            aria-hidden="true"
            className="dark:hidden absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.97)_0%,rgba(255,255,255,0.92)_34%,rgba(255,255,255,0.56)_58%,rgba(255,255,255,0.06)_100%)]"
          />
          <div
            aria-hidden="true"
            className="dark:hidden absolute inset-0 bg-gradient-to-b from-white/50 via-transparent to-white/35"
          />
          {/* Dark Mode: Deep charcoal-forest left wash fading smoothly to clear field photography on the right */}
          <div
            aria-hidden="true"
            className="hidden dark:block absolute inset-0 bg-[linear-gradient(90deg,rgba(20,25,23,0.96)_0%,rgba(20,25,23,0.88)_36%,rgba(20,25,23,0.48)_62%,rgba(20,25,23,0.12)_100%)]"
          />
          <div
            aria-hidden="true"
            className="hidden dark:block absolute inset-0 bg-gradient-to-b from-[#141917]/35 via-transparent to-[#141917]/55"
          />
        </>
      ) : (
        <>
          {/* Translucent Neutral Grey Scrim — Shows Video & Photos Clearly Without Hiding Visuals */}
          <div
            aria-hidden="true"
            className={
              isAmbient
                ? "absolute inset-0 bg-gradient-to-b from-[#141917]/45 via-[#141917]/24 to-[#141917]/58"
                : "absolute inset-0 bg-gradient-to-b from-[#141917]/36 via-[#141917]/16 to-[#141917]/52"
            }
          />
          {/* Subtle Soft Light-Green Highlight */}
          <div
            aria-hidden="true"
            className="absolute -top-24 right-0 h-80 w-80 rounded-full bg-[#86EFAC]/12 blur-3xl animate-isoko-float-soft"
          />
        </>
      )}

      {/* Subtle Progress Switchers (Hero Only) */}
      {showControls && slides.length > 1 && (
        <div
          className={`pointer-events-auto absolute z-20 flex items-center gap-2 rounded-full px-3 py-1.5 backdrop-blur-sm ${
            scrimMode === "editorial-left"
              ? "bottom-4 right-5 border border-black/10 dark:border-white/15 bg-white/80 dark:bg-[#141917]/80"
              : "bottom-4 left-1/2 -translate-x-1/2 border border-[#34403A]/85 bg-[#141917]/80"
          }`}
          role="group"
          aria-label="Background video and photo slides"
        >
          {slides.map((slide, idx) => {
            const isActive = idx === activeIndex;
            const label =
              slide.type === "video"
                ? `Show background video ${idx + 1}`
                : `Show background photo ${idx + 1}`;
            return (
              <button
                key={slide.src}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={label}
                aria-pressed={isActive}
                className={`relative h-1.5 overflow-hidden rounded-full transition-all cursor-pointer ${
                  scrimMode === "editorial-left"
                    ? "bg-[#0A0D0B]/20 dark:bg-white/30"
                    : "bg-white/30"
                }`}
                style={{ width: isActive ? "36px" : "12px" }}
              >
                {isActive && (
                  <span
                    key={`prog-${activeIndex}-${activeDurationMs}`}
                    style={{ animationDuration: `${activeDurationMs}ms` }}
                    className={`ppr-slide-progress absolute inset-0 rounded-full ${
                      scrimMode === "editorial-left"
                        ? "bg-[#166534] dark:bg-[#86EFAC]"
                        : "bg-[#86EFAC]"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

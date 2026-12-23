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
    src: "/assets/aistudio/LYNARTSTUDIO._8_a86930a1.jpg",
    alt: "Community fellowship and meal sharing during a Pig Project Rwanda gathering",
    objectPosition: "50% 35%",
    motionClass: "ppr-kb-2",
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
}: {
  variant?: "hero" | "ambient";
  slides?: BackgroundSlide[];
  showControls?: boolean;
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

      {/* Light Translucent Scrim — Shows Video & Photos Clearly Without a Dark Navy Wall */}
      <div
        aria-hidden="true"
        className={
          isAmbient
            ? "absolute inset-0 bg-gradient-to-b from-[#0B121E]/40 via-[#0B121E]/22 to-[#0B121E]/52"
            : "absolute inset-0 bg-gradient-to-b from-[#0B121E]/32 via-[#0B121E]/14 to-[#0B121E]/48"
        }
      />

      {/* Subtle Warm Logo-Orange Highlight */}
      <div
        aria-hidden="true"
        className="absolute -top-24 right-0 h-80 w-80 rounded-full bg-[#F68211]/12 blur-3xl animate-isoko-float-soft"
      />

      {/* Subtle Bottom Progress Switchers (Hero Only) */}
      {showControls && slides.length > 1 && (
        <div
          className="pointer-events-auto absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#253752]/80 bg-[#0B121E]/75 px-3 py-1.5 backdrop-blur-sm"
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
                className="relative h-1.5 overflow-hidden rounded-full bg-white/25 transition-all cursor-pointer"
                style={{ width: isActive ? "36px" : "12px" }}
              >
                {isActive && (
                  <span
                    key={`prog-${activeIndex}-${activeDurationMs}`}
                    style={{ animationDuration: `${activeDurationMs}ms` }}
                    className="ppr-slide-progress absolute inset-0 rounded-full bg-[#F68211]"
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

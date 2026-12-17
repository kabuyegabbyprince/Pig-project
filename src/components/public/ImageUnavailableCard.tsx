"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";

interface ImageUnavailableCardProps {
  variant?: "light" | "dark";
  className?: string;
  label?: string;
  compact?: boolean;
}

export function ImageUnavailableCard({
  variant = "light",
  className = "",
  label,
  compact = false,
}: ImageUnavailableCardProps) {
  const isDark = variant === "dark";

  return (
    <div
      className={`flex flex-col items-center justify-center text-center select-none ${
        compact ? "gap-1 p-1.5" : "gap-2 p-4"
      } ${
        isDark
          ? "bg-[#111B2E] text-slate-300 border border-white/10"
          : "bg-[#F2F4F7] text-[#475569] border border-[#E2E8F0]/80"
      } ${className}`}
      role="img"
      aria-label={label ? `${label} - Image is unavailable` : "Image is unavailable"}
    >
      <div
        className={`flex items-center justify-center ${
          compact ? "h-5 w-5 rounded-md" : "h-10 w-10 rounded-xl"
        } ${
          isDark
            ? "bg-white/10 text-[#FE940D]"
            : "bg-white text-[#64748B] border border-[#E2E8F0]"
        }`}
      >
        <ImageOff className={compact ? "h-3 w-3" : "h-5 w-5"} />
      </div>
      <span
        className={`font-semibold ${
          compact ? "text-[9px] leading-tight" : "text-xs tracking-wide"
        } ${isDark ? "text-slate-200" : "text-[#334155]"}`}
      >
        Image is unavailable
      </span>
      {!compact && label ? (
        <span
          className={`max-w-[220px] truncate text-[11px] ${
            isDark ? "text-slate-400" : "text-[#64748B]"
          }`}
        >
          {label}
        </span>
      ) : null}
    </div>
  );
}

interface SafePublicImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  fallbackClassName?: string;
  variant?: "light" | "dark";
  fallbackLabel?: string;
  loading?: "lazy" | "eager";
  compactFallback?: boolean;
}

export function SafePublicImage({
  src,
  alt,
  className = "h-full w-full object-cover",
  fallbackClassName = "h-full w-full",
  variant = "light",
  fallbackLabel,
  loading,
  compactFallback = false,
}: SafePublicImageProps) {
  const cleanSrc = src?.trim() || "";
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!cleanSrc || failedSrc === cleanSrc) {
    return (
      <ImageUnavailableCard
        variant={variant}
        className={fallbackClassName}
        label={fallbackLabel}
        compact={compactFallback}
      />
    );
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={cleanSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(cleanSrc)}
      className={className}
    />
  );
}

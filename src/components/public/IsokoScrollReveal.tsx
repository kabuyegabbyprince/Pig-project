"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type RevealAnimation = "fade-up" | "fade-down" | "fade-left" | "fade-right" | "zoom-in";

interface IsokoRevealProps {
  children: ReactNode;
  animation?: RevealAnimation;
  delay?: number;
  className?: string;
}

/**
 * Scroll-triggered reveal matching isokogroups.com AOS animations
 * using compositor-only transform/opacity and respecting prefers-reduced-motion.
 */
export function IsokoReveal({
  children,
  animation = "fade-up",
  delay = 0,
  className = "",
}: IsokoRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      const rafId = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(rafId);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -36px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-isoko-reveal={animation}
      data-visible={visible ? "true" : "false"}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={`isoko-reveal ${className}`}
    >
      {children}
    </div>
  );
}

"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

type ThemeMode = "light" | "dark";

export function applyThemeMode(theme: ThemeMode, persist = true) {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  root.classList.toggle("dark", theme === "dark");
  if (persist) {
    try {
      localStorage.setItem("pp_pref_theme", theme);
    } catch {
      // Ignore storage access errors
    }
  }
  window.dispatchEvent(new CustomEvent("pp-theme-change", { detail: theme }));
}

function subscribeTheme(callback: () => void) {
  const onThemeChange = () => callback();
  const onStorage = (e: StorageEvent) => {
    if (e.key === "pp_pref_theme" && (e.newValue === "light" || e.newValue === "dark")) {
      applyThemeMode(e.newValue, false);
    }
  };
  window.addEventListener("pp-theme-change", onThemeChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener("pp-theme-change", onThemeChange);
    window.removeEventListener("storage", onStorage);
  };
}

function getThemeSnapshot(): ThemeMode {
  return document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";
}

function getServerSnapshot(): ThemeMode {
  return "light";
}

export function ThemeToggle({
  className = "",
  showLabel = false,
}: {
  className?: string;
  showLabel?: boolean;
}) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerSnapshot
  );

  const nextTheme: ThemeMode = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={() => applyThemeMode(nextTheme)}
      aria-label={`Switch to ${nextTheme} mode`}
      title={`Switch to ${nextTheme} mode`}
      className={`theme-toggle-btn inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${className}`}
    >
      {theme === "dark" ? (
        <Sun className="h-4 w-4 text-[#FFB347]" />
      ) : (
        <Moon className="h-4 w-4 text-slate-700 dark:text-[#FFB347]" />
      )}
      {showLabel && (
        <span className="whitespace-nowrap">
          {theme === "dark" ? "Light" : "Dark"}
        </span>
      )}
    </button>
  );
}

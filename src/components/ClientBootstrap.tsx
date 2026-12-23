"use client";

import { useEffect } from "react";

export function ClientBootstrap() {
  useEffect(() => {
    try {
      if (window.location.hash === "#impact" || window.location.hash === "#/impact") {
        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, "", window.location.pathname || "/");
        }
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      const stored = localStorage.getItem("pp_pref_theme");
      const theme = stored === "dark" ? "dark" : "light";
      const size = localStorage.getItem("pp_pref_text_size") || "default";
      document.documentElement.setAttribute("data-theme", theme);
      document.documentElement.classList.toggle("dark", theme === "dark");
      document.documentElement.setAttribute("data-text-size", size);
    } catch {
      // Ignore storage or history errors in restricted browser contexts
    }
  }, []);

  return null;
}

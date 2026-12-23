"use client";

import { useEffect } from "react";
import { RefreshCw, AlertTriangle } from "lucide-react";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Dashboard action/render error:", error);
  }, [error]);

  const isStaleAction =
    error.message?.includes("unexpected response") ||
    error.message?.includes("was not found on the server");

  return (
    <div className="mx-auto my-12 max-w-lg rounded-2xl border border-[#253752] bg-[#101A2B] p-8 text-center shadow-2xl isoko-page-enter">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F68211]/15 text-[#F68211]">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h2 className="font-isoko-display mt-4 text-2xl font-bold text-[#F5F7FB]">
        {isStaleAction ? "Session or page needs a refresh" : "Something went wrong"}
      </h2>
      <p className="mt-2 text-sm text-[#9BAAC0]">
        {isStaleAction
          ? "The server updated while this page was open. Refresh the page and submit your action again."
          : error.message || "An unexpected error occurred while processing your request."}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="isoko-hover-glow inline-flex items-center gap-2 rounded-lg bg-[#F68211] px-4 py-2 text-sm font-semibold text-[#0B121E] hover:bg-[#DC6E06] transition-all cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Refresh Page</span>
        </button>
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-lg border border-[#253752] bg-[#162338] px-4 py-2 text-sm font-semibold text-[#F5F7FB] hover:border-[#F68211]/60 transition-colors cursor-pointer"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}

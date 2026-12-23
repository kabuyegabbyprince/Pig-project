"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="isoko-site flex min-h-screen items-center justify-center bg-[#0B121E] text-[#F5F7FB] px-4">
      <div className="w-full max-w-md rounded-2xl border border-[#253752] bg-[#101A2B] p-8 text-center shadow-2xl isoko-page-enter">
        <h1 className="font-isoko-display text-2xl font-bold text-[#F5F7FB]">Unable to complete request</h1>
        <p className="mt-2 text-sm text-[#9BAAC0]">
          Please refresh the page and try again.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="isoko-hover-glow inline-flex items-center gap-2 rounded-lg bg-[#F68211] px-5 py-2.5 text-xs font-semibold text-[#0B121E] hover:bg-[#DC6E06] transition-all cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh Page</span>
          </button>
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-lg border border-[#253752] bg-[#162338] px-5 py-2.5 text-xs font-semibold text-[#F5F7FB] hover:border-[#F68211]/60 transition-colors cursor-pointer"
          >
            Try Again
          </button>
          <Link
            href="/"
            prefetch={false}
            className="rounded-lg border border-[#253752] bg-[#162338] px-5 py-2.5 text-xs font-semibold text-[#F5F7FB] hover:border-[#F68211]/60 transition-colors"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}

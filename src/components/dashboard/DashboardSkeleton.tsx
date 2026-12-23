export function DashboardSkeleton() {
  return (
    <div className="space-y-8 animate-pulse" aria-busy="true" aria-label="Loading workspace">
      <div className="space-y-2.5">
        <div className="h-3 w-40 rounded-md bg-[#1E2F49]" />
        <div className="h-8 w-72 max-w-full rounded-lg bg-[#1E2F49]" />
        <div className="h-4 w-96 max-w-full rounded-md bg-[#162338]" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-[#253752] bg-[#101A2B] p-5 shadow-xs space-y-3"
          >
            <div className="h-10 w-10 rounded-xl bg-[#1E2F49]" />
            <div className="h-3 w-28 rounded bg-[#1E2F49]" />
            <div className="h-7 w-20 rounded-md bg-[#1E2F49]" />
            <div className="h-3 w-36 rounded bg-[#162338]" />
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-[#253752] bg-[#101A2B] p-6 shadow-xs space-y-4">
        <div className="h-5 w-44 rounded bg-[#1E2F49]" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-[#253752] bg-[#162338] p-4 space-y-3"
            >
              <div className="h-9 w-9 rounded-lg bg-[#1E2F49]" />
              <div className="h-4 w-32 rounded bg-[#1E2F49]" />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[#253752] bg-[#101A2B] p-6 shadow-xs space-y-4">
        <div className="h-5 w-56 rounded bg-[#1E2F49]" />
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-10 w-full rounded-lg bg-[#162338]" />
          ))}
        </div>
      </div>
    </div>
  );
}

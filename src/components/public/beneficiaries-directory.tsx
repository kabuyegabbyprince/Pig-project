"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import type { PublicFamilySummary } from "./public-data";
import { SafePublicImage } from "./ImageUnavailableCard";

export default function BeneficiariesDirectory({
  families,
}: {
  families: PublicFamilySummary[];
}) {
  const [query, setQuery] = useState("");
  const [districtFilter, setDistrictFilter] = useState("All");

  const districts = useMemo(() => {
    return Array.from(
      new Set(families.map((f) => f.districtName).filter(Boolean) as string[])
    ).sort();
  }, [families]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return families.filter((fam) => {
      if (districtFilter !== "All" && fam.districtName !== districtFilter) {
        return false;
      }
      if (!q) return true;
      const displayLabel = `Household ${fam.referenceCode}`;
      const haystack = `${displayLabel} ${fam.locationLabel} ${
        fam.cooperativeName || ""
      } ${fam.statusLabel}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [families, query, districtFilter]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-xl border border-[#253752] bg-[#101A2B] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9BAAC0]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search household code, location, or cooperative..."
            className="w-full rounded-lg border border-[#253752] bg-[#0B121E] py-2 pl-9 pr-3 text-sm text-[#F5F7FB] placeholder:text-[#6B7D96] focus:border-[#F68211] focus:outline-none focus:ring-2 focus:ring-[#F68211]/25 transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="district-filter" className="text-xs font-semibold text-[#9BAAC0]">
            District:
          </label>
          <select
            id="district-filter"
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="rounded-lg border border-[#253752] bg-[#0B121E] px-3 py-2 text-xs font-semibold text-[#F5F7FB] focus:border-[#F68211] focus:outline-none cursor-pointer"
          >
            <option value="All">All Districts ({families.length})</option>
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#253752] bg-[#101A2B] p-10 text-center text-sm text-[#9BAAC0]">
          No supported household records match your search criteria.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((family) => {
            const displayLabel = `Household ${family.referenceCode}`;
            return (
              <Link
                key={family.id}
                href={`/beneficiaries/${family.id}`}
                className="isoko-hover-lift group flex flex-col overflow-hidden rounded-xl border border-[#253752] bg-[#101A2B]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#162338]">
                  <SafePublicImage
                    src={family.photoUrl}
                    alt={displayLabel}
                    loading="lazy"
                    fallbackLabel={displayLabel}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101A2B]/80 via-transparent to-transparent" />
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="text-xs font-medium text-[#FFB347]">
                    {family.statusLabel}
                    {family.districtName ? ` · ${family.districtName}` : ""}
                  </div>
                  <h2 className="font-isoko-display mt-1.5 text-lg font-bold tracking-tight text-[#F5F7FB] group-hover:text-[#F68211] transition-colors">
                    {displayLabel}
                  </h2>
                  <div className="mt-1 text-xs text-[#9BAAC0] truncate">
                    {family.locationLabel}
                  </div>
                  <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-[#9BAAC0]">
                    {family.storyExcerpt}
                  </p>
                  <div className="mt-4 border-t border-[#253752] pt-3 flex items-center justify-between text-xs font-medium text-[#F68211]">
                    <span className="tabular-nums text-[#9BAAC0]">
                      {family.distributionsCount} received &middot; {family.returnsCount} returned
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold group-hover:text-[#FFB347] transition-colors">
                      <span>View Summary</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, Users } from "lucide-react";
import type { PublicFamilySummary } from "./public-data";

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
      const haystack = `${fam.fullName} ${fam.locationLabel} ${
        fam.cooperativeName || ""
      } ${fam.statusLabel}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [families, query, districtFilter]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#475569]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search family name, location, or cooperative..."
            className="w-full rounded-lg border border-[#E2E8F0] bg-white py-2 pl-9 pr-3 text-sm text-[#101827] placeholder:text-[#64748B] focus:border-[#FF8A00] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="district-filter" className="text-xs font-semibold text-[#475569]">
            District:
          </label>
          <select
            id="district-filter"
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-[#101827] focus:border-[#FF8A00] focus:outline-none"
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
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-10 text-center text-sm text-[#475569]">
          No supported family profiles match your search criteria.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((family) => (
            <Link
              key={family.id}
              href={`/beneficiaries/${family.id}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white transition-all hover:border-[#FF8A00]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F1F5F9]">
                {family.photoUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={family.photoUrl}
                    alt={family.fullName}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#475569]">
                    <Users className="h-8 w-8" />
                    <span className="text-xs font-medium text-[#475569]">
                      Supported Family
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="text-xs font-medium text-[#B85400]">
                  {family.statusLabel}
                  {family.districtName ? ` · ${family.districtName}` : ""}
                </div>
                <h2 className="mt-1.5 text-lg font-bold tracking-tight text-[#101827] group-hover:text-[#B85400]">
                  {family.fullName}
                </h2>
                <div className="mt-1 text-xs text-[#475569] truncate">
                  {family.locationLabel}
                </div>
                <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-[#475569]">
                  {family.storyExcerpt}
                </p>
                <div className="mt-4 border-t border-[#E2E8F0] pt-3 flex items-center justify-between text-xs font-medium text-[#B85400]">
                  <span className="tabular-nums text-[#475569]">
                    {family.distributionsCount} received &middot; {family.returnsCount} returned
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <span>View Story</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

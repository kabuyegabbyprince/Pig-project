"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, MapPin, Search, Users, X } from "lucide-react";
import type {
  PublicCooperativeSummary,
  PublicFamilySummary,
  PublicLocationDistrict,
} from "./public-data";

type ResultScope = "all" | "cooperatives" | "beneficiaries";

export default function PublicSearchDiscovery({
  cooperatives,
  families,
  locations,
}: {
  cooperatives: PublicCooperativeSummary[];
  families: PublicFamilySummary[];
  locations: PublicLocationDistrict[];
}) {
  const [query, setQuery] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("ALL");
  const [scope, setScope] = useState<ResultScope>("all");

  const activeDistricts = useMemo(() => {
    const names = new Set<string>();
    for (const c of cooperatives) {
      if (c.districtName) names.add(c.districtName);
    }
    for (const f of families) {
      if (f.districtName) names.add(f.districtName);
    }
    for (const l of locations) {
      if (l.beneficiariesCount > 0 || l.cooperativesCount > 0) {
        names.add(l.name);
      }
    }
    return Array.from(names).sort();
  }, [cooperatives, families, locations]);

  const trimmedQuery = query.trim().toLowerCase();
  const hasActiveFilter =
    trimmedQuery.length > 0 || selectedDistrict !== "ALL" || scope !== "all";

  const matchedCooperatives = useMemo(() => {
    if (scope === "beneficiaries") return [];
    return cooperatives.filter((c) => {
      if (
        selectedDistrict !== "ALL" &&
        (c.districtName || "").toLowerCase() !== selectedDistrict.toLowerCase()
      ) {
        return false;
      }
      if (!trimmedQuery) return true;
      const haystack = [
        c.name,
        c.districtName || "",
        c.sectorName || "",
        c.cellName || "",
        ...c.villageNames,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(trimmedQuery);
    });
  }, [cooperatives, selectedDistrict, trimmedQuery, scope]);

  const matchedFamilies = useMemo(() => {
    if (scope === "cooperatives") return [];
    return families.filter((f) => {
      if (
        selectedDistrict !== "ALL" &&
        (f.districtName || "").toLowerCase() !== selectedDistrict.toLowerCase()
      ) {
        return false;
      }
      if (!trimmedQuery) return true;
      const haystack = [
        f.fullName,
        f.districtName || "",
        f.sectorName || "",
        f.cellName || "",
        f.villageName || "",
        f.cooperativeName || "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(trimmedQuery);
    });
  }, [families, selectedDistrict, trimmedQuery, scope]);

  const totalMatches = matchedCooperatives.length + matchedFamilies.length;
  const visibleCoops = hasActiveFilter
    ? matchedCooperatives.slice(0, 6)
    : matchedCooperatives.slice(0, 3);
  const visibleFamilies = hasActiveFilter
    ? matchedFamilies.slice(0, 6)
    : matchedFamilies.slice(0, 3);

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-7 space-y-6">
      {/* Search Bar & Scope Switch */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-2xl">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#475569]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by cooperative name, district, sector, village, or beneficiary name..."
            aria-label="Search cooperatives, locations, and beneficiaries"
            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 pl-10 pr-10 text-sm text-[#101827] placeholder:text-[#64748B] focus:border-[#FF8A00] focus:bg-white focus:outline-none"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search query"
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#475569] hover:text-[#101827] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-1">
            {(
              [
                { id: "all", label: "All Results" },
                { id: "cooperatives", label: "Cooperatives" },
                { id: "beneficiaries", label: "Beneficiaries" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScope(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  scope === tab.id
                    ? "bg-[#101827] text-white"
                    : "text-[#475569] hover:text-[#101827]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedDistrict("ALL");
                setScope("all");
              }}
              className="text-xs font-semibold text-[#B85400] hover:underline px-2 py-1 cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Quick Location Filters */}
      {activeDistricts.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-b border-[#E2E8F0] pb-5">
          <span className="text-xs font-semibold text-[#475569] mr-1">
            Quick Locations:
          </span>
          <button
            type="button"
            onClick={() => setSelectedDistrict("ALL")}
            className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              selectedDistrict === "ALL"
                ? "bg-[#101827] text-white"
                : "bg-[#F1F5F9] text-[#101827] hover:bg-[#E2E8F0]"
            }`}
          >
            All Districts
          </button>
          {activeDistricts.slice(0, 8).map((district) => {
            const active = selectedDistrict === district;
            return (
              <button
                key={district}
                type="button"
                onClick={() => setSelectedDistrict(district)}
                className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? "bg-[#101827] text-white"
                    : "bg-[#F1F5F9] text-[#101827] hover:bg-[#E2E8F0]"
                }`}
              >
                <MapPin className={`h-3 w-3 shrink-0 ${active ? "text-[#FF8A00]" : "text-[#B85400]"}`} />
                <span>{district}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Results Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
        <span className="tabular-nums">
          {hasActiveFilter ? (
            <>
              Showing <strong className="text-[#101827]">{totalMatches}</strong>{" "}
              matching {totalMatches === 1 ? "record" : "records"}
              {selectedDistrict !== "ALL" ? ` in ${selectedDistrict}` : ""}
            </>
          ) : (
            <>
              Search instantly across{" "}
              <strong className="text-[#101827]">{cooperatives.length}</strong>{" "}
              cooperatives and{" "}
              <strong className="text-[#101827]">{families.length}</strong>{" "}
              supported families
            </>
          )}
        </span>

        <div className="flex items-center gap-4">
          <Link
            href="/cooperatives"
            className="font-semibold text-[#B85400] hover:underline"
          >
            All Cooperatives &rarr;
          </Link>
          <Link
            href="/beneficiaries"
            className="font-semibold text-[#B85400] hover:underline"
          >
            All Beneficiaries &rarr;
          </Link>
        </div>
      </div>

      {/* Compact Photo Results Grid */}
      {totalMatches === 0 ? (
        <div className="rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-8 text-center text-sm text-[#475569]">
          No cooperatives or beneficiaries match &ldquo;{query}&rdquo;
          {selectedDistrict !== "ALL" ? ` in ${selectedDistrict}` : ""}. Try another
          district, sector, village, or name.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCoops.map((coop) => (
            <Link
              key={`coop-${coop.id}`}
              href={`/cooperatives/${coop.id}`}
              className="group flex items-center gap-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 transition-colors hover:border-[#FF8A00] hover:bg-white"
            >
              <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-[#F1F5F9]">
                {coop.photoUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={coop.photoUrl}
                    alt={coop.name}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#475569]">
                    <Building2 className="h-5 w-5" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-semibold text-[#B85400]">
                  Cooperative &middot; {coop.districtName || coop.cellName}
                </div>
                <div className="mt-0.5 truncate text-sm font-bold text-[#101827] group-hover:text-[#B85400]">
                  {coop.name}
                </div>
                <div className="mt-0.5 truncate text-xs text-[#475569] tabular-nums">
                  {coop.familiesCount} members &middot; {coop.distributionsCount} pigs
                </div>
              </div>

              <ArrowRight className="h-4 w-4 shrink-0 text-[#475569] group-hover:text-[#FF8A00]" />
            </Link>
          ))}

          {visibleFamilies.map((fam) => (
            <Link
              key={`fam-${fam.id}`}
              href={`/beneficiaries/${fam.id}`}
              className="group flex items-center gap-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 transition-colors hover:border-[#FF8A00] hover:bg-white"
            >
              <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-[#F1F5F9]">
                {fam.photoUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={fam.photoUrl}
                    alt={fam.fullName}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#475569]">
                    <Users className="h-5 w-5" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-semibold text-[#475569]">
                  Beneficiary &middot; {fam.villageName || fam.districtName || "Rwanda"}
                </div>
                <div className="mt-0.5 truncate text-sm font-bold text-[#101827] group-hover:text-[#B85400]">
                  {fam.fullName}
                </div>
                <div className="mt-0.5 truncate text-xs text-[#475569] tabular-nums">
                  {fam.distributionsCount} received &middot; {fam.returnsCount} returned
                </div>
              </div>

              <ArrowRight className="h-4 w-4 shrink-0 text-[#475569] group-hover:text-[#FF8A00]" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

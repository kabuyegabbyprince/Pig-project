"use client";

import { useMemo, useState } from "react";
import { ArrowRight, MapPin } from "lucide-react";
import type {
  PublicCooperativeSummary,
  PublicProjectAreaSummary,
} from "@/lib/public-portal-types";

export const RWANDA_PROVINCES: Record<string, string[]> = {
  Kigali: ["Gasabo", "Kicukiro", "Nyarugenge"],
  North: ["Burera", "Gakenke", "Gicumbi", "Musanze", "Rulindo"],
  East: ["Bugesera", "Gatsibo", "Kayonza", "Kirehe", "Ngoma", "Nyagatare", "Rwamagana"],
  South: ["Gisagara", "Huye", "Kamonyi", "Muhanga", "Nyamagabe", "Nyanza", "Nyaruguru", "Ruhango"],
  West: ["Karongi", "Ngororero", "Nyabihu", "Nyamasheke", "Rubavu", "Rusizi", "Rutsiro"],
};

interface RwandaImpactExplorerProps {
  activeTab: "map" | "distribution" | "returns";
  onChangeTab: (tab: "map" | "distribution" | "returns") => void;
  cooperatives: PublicCooperativeSummary[];
  projectAreaSummaries?: PublicProjectAreaSummary[];
  totalPigsDistributed: number;
  returnedPiglets: number;
  litterbornCount: number;
  onSelectCooperative: (coopId: string) => void;
}

function joinParts(...parts: Array<string | null | undefined>): string {
  return parts
    .map((p) => (p ?? "").trim())
    .filter(Boolean)
    .join(" · ");
}

export function RwandaImpactExplorer({
  activeTab,
  onChangeTab,
  cooperatives,
  projectAreaSummaries = [],
  totalPigsDistributed,
  returnedPiglets,
  litterbornCount,
  onSelectCooperative,
}: RwandaImpactExplorerProps) {
  const [selectedDistrict, setSelectedDistrict] = useState<string>("");

  const activeDistrictSet = useMemo(() => {
    const set = new Set<string>();
    for (const c of cooperatives) {
      if (c.district) set.add(c.district.trim().toLowerCase());
    }
    return set;
  }, [cooperatives]);

  const matchingCooperatives = useMemo(() => {
    if (!selectedDistrict) return [];
    const target = selectedDistrict.trim().toLowerCase();
    return cooperatives.filter(
      (c) =>
        c.district.trim().toLowerCase() === target ||
        c.sector.trim().toLowerCase() === target ||
        c.cell.trim().toLowerCase() === target
    );
  }, [cooperatives, selectedDistrict]);

  const displayedDistributed = totalPigsDistributed;
  const displayedReturned = returnedPiglets;

  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-[1120px] px-5">
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#B85600]">
          Impact explorer
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <h1 className="ppr-display text-3xl sm:text-4xl text-[#101827] text-balance">
            See where and how we work
          </h1>
          <p className="text-sm text-[#556172]">
            Explore district presence, livestock distributions, and revolving returns.
          </p>
        </div>

        {/* Sub-tabs */}
        <div
          role="tablist"
          aria-label="Impact explorer views"
          className="mt-7 flex gap-2 border-b border-[#E2E8F0] overflow-x-auto"
        >
          {[
            { id: "map" as const, label: "Map" },
            { id: "distribution" as const, label: "Distribution" },
            { id: "returns" as const, label: "Returns" },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => onChangeTab(tab.id)}
                className={`whitespace-nowrap px-4 py-3 text-sm transition-colors border-b-2 cursor-pointer ${
                  isActive
                    ? "border-[#F68211] text-[#101827] font-semibold"
                    : "border-transparent text-[#556172] hover:text-[#101827]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mt-7">
          {activeTab === "map" && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <p className="text-sm text-[#556172]">
                  Select any district across Rwanda&apos;s five provinces to inspect local cooperatives.
                </p>
                <div className="flex items-center gap-4 text-xs text-[#556172]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded border border-[#F68211] bg-[#FFF4E6]" />
                    Active cooperative records
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded border border-[#E2E8F0] bg-white" />
                    Other districts
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {Object.entries(RWANDA_PROVINCES).map(([province, districts]) => (
                  <div
                    key={province}
                    className="rounded-xl border border-[#E2E8F0] bg-white p-3.5"
                  >
                    <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#B85600] mb-2.5">
                      {province}
                    </p>
                    <div className="space-y-1.5">
                      {districts.map((district) => {
                        const isActive = activeDistrictSet.has(district.toLowerCase());
                        const isSelected = selectedDistrict === district;
                        return (
                          <button
                            key={district}
                            type="button"
                            onClick={() =>
                              setSelectedDistrict((prev) =>
                                prev === district ? "" : district
                              )
                            }
                            className={`w-full text-left text-sm px-3 py-2 rounded-lg border transition-all cursor-pointer flex items-center justify-between ${
                              isSelected
                                ? "bg-[#101827] text-white border-[#101827] font-semibold ring-2 ring-[#F68211]"
                                : isActive
                                ? "bg-[#FFF4E6] text-[#101827] border-[#F68211]/50 font-semibold hover:border-[#F68211]"
                                : "bg-white text-[#556172] border-[#E2E8F0] hover:border-[#101827]/30 hover:text-[#101827]"
                            }`}
                          >
                            <span>{district}</span>
                            {isActive && (
                              <span
                                className={`h-2 w-2 rounded-full ${
                                  isSelected ? "bg-[#FE940D]" : "bg-[#F68211]"
                                }`}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {selectedDistrict ? (
                <div className="mt-8">
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <h2 className="ppr-display text-2xl text-[#101827] flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-[#F68211]" />
                      <span>{selectedDistrict} District</span>
                    </h2>
                    <button
                      type="button"
                      onClick={() => setSelectedDistrict("")}
                      className="text-xs font-semibold text-[#556172] hover:text-[#101827] cursor-pointer"
                    >
                      Clear selection
                    </button>
                  </div>

                  {matchingCooperatives.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#E2E8F0] bg-white p-8 text-center">
                      <p className="text-sm text-[#556172]">
                        No cooperative records are registered in {selectedDistrict} yet.
                      </p>
                    </div>
                  ) : (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {matchingCooperatives.map((coop) => {
                        const topLoc = joinParts(coop.district, coop.sector);
                        const subLoc = joinParts(coop.cell, coop.village);
                        return (
                          <button
                            key={coop.id}
                            type="button"
                            onClick={() => onSelectCooperative(coop.id)}
                            className="group text-left rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden hover:-translate-y-0.5 hover:border-[#F68211]/50 transition-all cursor-pointer"
                          >
                            <div className="p-5">
                              {topLoc && (
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#B85600]">
                                  {topLoc}
                                </p>
                              )}
                              <h3 className="ppr-display text-xl text-[#101827] mt-1 group-hover:text-[#B85600] transition-colors">
                                {coop.name}
                              </h3>
                              {subLoc && (
                                <p className="text-xs text-[#556172] mt-1">{subLoc}</p>
                              )}
                              <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex justify-between text-xs text-[#556172] tabular-nums">
                                <span>
                                  <strong className="block text-base text-[#101827]">
                                    {coop.memberCount}
                                  </strong>
                                  Members
                                </span>
                                <span>
                                  <strong className="block text-base text-[#101827]">
                                    {coop.pigsReceived}
                                  </strong>
                                  Received
                                </span>
                                <span>
                                  <strong className="block text-base text-[#101827]">
                                    {coop.pigsReturned}
                                  </strong>
                                  Returned
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                cooperatives.length > 0 && (
                  <div className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-[#101827]">
                          Active cooperatives ({cooperatives.length})
                        </p>
                        <p className="text-xs text-[#556172] mt-0.5">
                          Select a district above or jump straight to a cooperative profile.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {cooperatives.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => onSelectCooperative(c.id)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#FAFAF8] px-3.5 py-1.5 text-xs font-medium text-[#101827] hover:border-[#F68211] hover:bg-[#FFF4E6] transition-colors cursor-pointer"
                          >
                            <span>{c.name}</span>
                            <ArrowRight className="h-3 w-3 text-[#B85600]" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )
              )}

              {projectAreaSummaries.length > 0 && (
                <div className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#101827]">
                        Beneficiary coverage by project area
                      </p>
                      <p className="text-xs text-[#556172]">
                        Gasabo District · Rusororo Sector
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#B85600] tabular-nums">
                      {projectAreaSummaries.reduce((sum, a) => sum + a.totalBeneficiaries, 0)} total families
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-[#F2F4F7] text-xs font-semibold uppercase tracking-wider text-[#556172]">
                        <tr>
                          <th className="px-5 py-3">Project Area (Cell)</th>
                          <th className="px-5 py-3 text-right">Families</th>
                          <th className="px-5 py-3 text-right">Male</th>
                          <th className="px-5 py-3 text-right">Female</th>
                          <th className="px-5 py-3 text-right">Verified IDs</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0] tabular-nums">
                        {projectAreaSummaries.map((area) => (
                          <tr key={area.projectArea} className="hover:bg-[#FAFAF8]">
                            <td className="px-5 py-3 font-semibold text-[#101827]">
                              {area.projectArea}
                            </td>
                            <td className="px-5 py-3 text-right font-semibold text-[#101827]">
                              {area.totalBeneficiaries}
                            </td>
                            <td className="px-5 py-3 text-right text-[#556172]">
                              {area.male}
                            </td>
                            <td className="px-5 py-3 text-right text-[#556172]">
                              {area.female}
                            </td>
                            <td className="px-5 py-3 text-right text-[#B85600] font-medium">
                              {area.validNationalIds} / {area.totalBeneficiaries}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "distribution" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <p className="ppr-display text-3xl text-[#101827] tabular-nums">
                    {displayedDistributed.toLocaleString()}
                  </p>
                  <p className="text-xs font-medium text-[#556172] mt-1">
                    Pigs distributed to families
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <p className="ppr-display text-3xl text-[#101827] tabular-nums">
                    {cooperatives.length.toLocaleString()}
                  </p>
                  <p className="text-xs font-medium text-[#556172] mt-1">
                    Active cooperatives
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <p className="ppr-display text-3xl text-[#101827] tabular-nums">
                    {litterbornCount.toLocaleString()}
                  </p>
                  <p className="text-xs font-medium text-[#556172] mt-1">
                    Piglets born across litters
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F2F4F7] text-xs font-semibold uppercase tracking-wider text-[#556172]">
                      <tr>
                        <th className="px-5 py-3.5">Cooperative</th>
                        <th className="px-5 py-3.5">Location</th>
                        <th className="px-5 py-3.5">Members</th>
                        <th className="px-5 py-3.5 text-right">Distributed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {cooperatives.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-5 py-8 text-center text-sm text-[#556172]">
                            Cooperative distribution records will appear here as distributions are logged.
                          </td>
                        </tr>
                      ) : (
                        cooperatives.map((c) => {
                          const loc = joinParts(c.district, c.sector, c.cell);
                          return (
                            <tr key={c.id} className="hover:bg-[#FAFAF8] transition-colors">
                              <td className="px-5 py-3.5 font-semibold text-[#101827]">
                                <button
                                  type="button"
                                  onClick={() => onSelectCooperative(c.id)}
                                  className="text-left text-[#B85600] hover:text-[#101827] hover:underline cursor-pointer"
                                >
                                  {c.name}
                                </button>
                              </td>
                              <td className="px-5 py-3.5 text-[#556172]">
                                {loc || "—"}
                              </td>
                              <td className="px-5 py-3.5 tabular-nums text-[#101827]">
                                {c.memberCount}
                              </td>
                              <td className="px-5 py-3.5 text-right font-semibold tabular-nums text-[#101827]">
                                {c.pigsReceived}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === "returns" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <p className="ppr-display text-3xl text-[#101827] tabular-nums">
                    {displayedReturned.toLocaleString()}
                  </p>
                  <p className="text-xs font-medium text-[#556172] mt-1">
                    Pigs / piglets returned
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <p className="ppr-display text-3xl text-[#B85600] tabular-nums">
                    {displayedReturned.toLocaleString()}
                  </p>
                  <p className="text-xs font-medium text-[#556172] mt-1">
                    Returned into revolving cycle
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <p className="ppr-display text-3xl text-[#101827] tabular-nums">
                    {displayedDistributed > 0
                      ? `${Math.min(100, Math.round((displayedReturned / displayedDistributed) * 100))}%`
                      : "0%"}
                  </p>
                  <p className="text-xs font-medium text-[#556172] mt-1">
                    Program return rate
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F2F4F7] text-xs font-semibold uppercase tracking-wider text-[#556172]">
                      <tr>
                        <th className="px-5 py-3.5">Cooperative</th>
                        <th className="px-5 py-3.5">District</th>
                        <th className="px-5 py-3.5">Return Progress</th>
                        <th className="px-5 py-3.5 text-right">Returned</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {cooperatives.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-5 py-8 text-center text-sm text-[#556172]">
                            Cooperative return records will appear here as repayments are verified.
                          </td>
                        </tr>
                      ) : (
                        cooperatives.map((c) => {
                          const pct =
                            c.pigsReceived > 0
                              ? Math.min(100, Math.round((c.pigsReturned / c.pigsReceived) * 100))
                              : 0;
                          return (
                            <tr key={c.id} className="hover:bg-[#FAFAF8] transition-colors">
                              <td className="px-5 py-3.5 font-semibold text-[#101827]">
                                <button
                                  type="button"
                                  onClick={() => onSelectCooperative(c.id)}
                                  className="text-left text-[#B85600] hover:text-[#101827] hover:underline cursor-pointer"
                                >
                                  {c.name}
                                </button>
                              </td>
                              <td className="px-5 py-3.5 text-[#556172]">
                                {c.district || c.cell || "—"}
                              </td>
                              <td className="px-5 py-3.5 min-w-[160px]">
                                <div className="flex items-center gap-2.5">
                                  <div className="h-2 flex-1 rounded-full bg-[#E2E8F0] overflow-hidden">
                                    <div
                                      className="h-full rounded-full bg-[#F68211]"
                                      style={{ width: `${pct}%` }}
                                    />
                                  </div>
                                  <span className="text-xs font-semibold tabular-nums text-[#556172]">
                                    {pct}%
                                  </span>
                                </div>
                              </td>
                              <td className="px-5 py-3.5 text-right font-semibold tabular-nums text-[#101827]">
                                {c.pigsReturned}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

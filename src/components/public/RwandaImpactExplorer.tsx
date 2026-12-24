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

export type ImpactExplorerTab = "all" | "map" | "distribution" | "returns";

interface RwandaImpactExplorerProps {
  activeTab: ImpactExplorerTab;
  onChangeTab: (tab: ImpactExplorerTab) => void;
  cooperatives: PublicCooperativeSummary[];
  projectAreaSummaries?: PublicProjectAreaSummary[];
  totalPigsDistributed: number;
  returnedPiglets: number;
  litterbornCount: number;
  onSelectCooperative: (coopId: string) => void;
  compactHeader?: boolean;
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
  compactHeader = false,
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
  const showAll = activeTab === "all";

  return (
    <section id="impact-explorer" className={compactHeader ? "py-6 sm:py-8" : "py-12 sm:py-16"}>
      <div className={compactHeader ? "mx-auto max-w-5xl" : "mx-auto max-w-[1120px] px-5"}>
        <button
          type="button"
          onClick={() => onChangeTab("all")}
          className="cursor-pointer text-left text-xs font-semibold uppercase tracking-[0.1em] text-[#166534] dark:text-[#86EFAC] hover:underline"
        >
          Impact explorer
        </button>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          {compactHeader ? (
            <h2 className="ppr-display text-2xl sm:text-3xl font-bold text-black dark:text-white text-balance">
              See where and how we work
            </h2>
          ) : (
            <h1 className="ppr-display text-3xl sm:text-4xl font-bold text-black dark:text-white text-balance">
              See where and how we work
            </h1>
          )}
          <p className="text-sm text-black/75 dark:text-[#C4CEC8]">
            Explore district presence, livestock distributions, and revolving returns.
          </p>
        </div>

        {/* Sub-tabs */}
        <div
          role="tablist"
          aria-label="Impact explorer views"
          className="mt-7 flex gap-2 border-b border-[#DDE3DF] dark:border-[#2E3833] overflow-x-auto"
        >
          {[
            { id: "all" as const, label: "All" },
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
                    ? "border-[#1F7A4D] dark:border-[#86EFAC] text-black dark:text-white font-semibold"
                    : "border-transparent text-black/65 dark:text-[#9BAAC0] hover:text-black dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mt-7 space-y-10">
          {(showAll || activeTab === "map") && (
            <div>
              {showAll && (
                <h3 className="font-isoko-display mb-4 text-xl font-bold text-black dark:text-white">
                  District Map &amp; Project Areas
                </h3>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <p className="text-sm text-black/75 dark:text-[#C4CEC8]">
                  Select any district across Rwanda&apos;s five provinces to inspect local cooperatives.
                </p>
                <div className="flex items-center gap-4 text-xs text-black/70 dark:text-[#C4CEC8]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded border border-[#1F7A4D] bg-[#D6EFE0] dark:bg-[#228B4E]/25" />
                    Active cooperative records
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded border border-[#DDE3DF] dark:border-[#2E3833] bg-white dark:bg-[#1D2421]" />
                    Other districts
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {Object.entries(RWANDA_PROVINCES).map(([province, districts]) => (
                  <div
                    key={province}
                    className="rounded-xl border border-[#DDE3DF] dark:border-[#2E3833] bg-white dark:bg-[#1D2421] p-3.5"
                  >
                    <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#166534] dark:text-[#86EFAC] mb-2.5">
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
                                ? "bg-[#2B3330] text-white border-[#2B3330] font-semibold ring-2 ring-[#1F7A4D]"
                                : isActive
                                ? "bg-[#D6EFE0] dark:bg-[#228B4E]/20 text-black dark:text-white border-[#1F7A4D]/60 font-semibold hover:border-[#1F7A4D]"
                                : "bg-white dark:bg-[#141917] text-black/75 dark:text-[#C4CEC8] border-[#DDE3DF] dark:border-[#2E3833] hover:border-[#1F7A4D]/40 hover:text-black dark:hover:text-white"
                            }`}
                          >
                            <span>{district}</span>
                            {isActive && (
                              <span
                                className={`h-2 w-2 rounded-full ${
                                  isSelected ? "bg-[#86EFAC]" : "bg-[#1F7A4D] dark:bg-[#86EFAC]"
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
                    <h2 className="ppr-display text-2xl font-bold text-black dark:text-white flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-[#1F7A4D] dark:text-[#86EFAC]" />
                      <span>{selectedDistrict} District</span>
                    </h2>
                    <button
                      type="button"
                      onClick={() => setSelectedDistrict("")}
                      className="text-xs font-semibold text-black/70 dark:text-[#C4CEC8] hover:text-black dark:hover:text-white cursor-pointer"
                    >
                      Clear selection
                    </button>
                  </div>

                  {matchingCooperatives.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#DDE3DF] dark:border-[#2E3833] bg-white dark:bg-[#1D2421] p-8 text-center">
                      <p className="text-sm text-black/70 dark:text-[#C4CEC8]">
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
                            className="group text-left rounded-2xl border border-[#DDE3DF] dark:border-[#2E3833] bg-white dark:bg-[#1D2421] overflow-hidden hover:-translate-y-0.5 hover:border-[#1F7A4D]/60 transition-all cursor-pointer"
                          >
                            <div className="p-5">
                              {topLoc && (
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#166534] dark:text-[#86EFAC]">
                                  {topLoc}
                                </p>
                              )}
                              <h3 className="ppr-display text-xl font-bold text-black dark:text-white mt-1 group-hover:text-[#166534] dark:group-hover:text-[#86EFAC] transition-colors">
                                {coop.name}
                              </h3>
                              {subLoc && (
                                <p className="text-xs text-black/65 dark:text-[#C4CEC8] mt-1">{subLoc}</p>
                              )}
                              <div className="mt-4 pt-3 border-t border-[#E5EAE7] dark:border-[#2E3833] flex justify-between text-xs text-black/70 dark:text-[#C4CEC8] tabular-nums">
                                <span>
                                  <strong className="block text-base text-black dark:text-white">
                                    {coop.memberCount}
                                  </strong>
                                  Members
                                </span>
                                <span>
                                  <strong className="block text-base text-black dark:text-white">
                                    {coop.pigsReceived}
                                  </strong>
                                  Received
                                </span>
                                <span>
                                  <strong className="block text-base text-black dark:text-white">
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
                  <div className="mt-8 rounded-2xl border border-[#DDE3DF] dark:border-[#2E3833] bg-white dark:bg-[#1D2421] p-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-black dark:text-white">
                          Active cooperatives ({cooperatives.length})
                        </p>
                        <p className="text-xs text-black/65 dark:text-[#C4CEC8] mt-0.5">
                          Select a district above or jump straight to a cooperative profile.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {cooperatives.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => onSelectCooperative(c.id)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#DDE3DF] dark:border-[#2E3833] bg-[#F7F9F8] dark:bg-[#141917] px-3.5 py-1.5 text-xs font-medium text-black dark:text-white hover:border-[#1F7A4D] hover:bg-[#D6EFE0] dark:hover:bg-[#228B4E]/20 transition-colors cursor-pointer"
                          >
                            <span>{c.name}</span>
                            <ArrowRight className="h-3 w-3 text-[#166534] dark:text-[#86EFAC]" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )
              )}

              {projectAreaSummaries.length > 0 && (
                <div className="mt-8 rounded-2xl border border-[#DDE3DF] dark:border-[#2E3833] bg-white dark:bg-[#1D2421] overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#E5EAE7] dark:border-[#2E3833] flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-black dark:text-white">
                        Beneficiary coverage by project area
                      </p>
                      <p className="text-xs text-black/65 dark:text-[#C4CEC8]">
                        Gasabo District · Rusororo Sector
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#166534] dark:text-[#86EFAC] tabular-nums">
                      {projectAreaSummaries.reduce((sum, a) => sum + a.totalBeneficiaries, 0)} total families
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-[#F4F6F5] dark:bg-[#252E2A] text-xs font-semibold uppercase tracking-wider text-black/75 dark:text-[#C4CEC8]">
                        <tr>
                          <th className="px-5 py-3">Project Area (Cell)</th>
                          <th className="px-5 py-3 text-right">Families</th>
                          <th className="px-5 py-3 text-right">Male</th>
                          <th className="px-5 py-3 text-right">Female</th>
                          <th className="px-5 py-3 text-right">Verified IDs</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5EAE7] dark:divide-[#2E3833] tabular-nums">
                        {projectAreaSummaries.map((area) => (
                          <tr key={area.projectArea} className="hover:bg-[#F7F9F8] dark:hover:bg-[#252E2A]">
                            <td className="px-5 py-3 font-semibold text-black dark:text-white">
                              {area.projectArea}
                            </td>
                            <td className="px-5 py-3 text-right font-semibold text-black dark:text-white">
                              {area.totalBeneficiaries}
                            </td>
                            <td className="px-5 py-3 text-right text-black/70 dark:text-[#C4CEC8]">
                              {area.male}
                            </td>
                            <td className="px-5 py-3 text-right text-black/70 dark:text-[#C4CEC8]">
                              {area.female}
                            </td>
                            <td className="px-5 py-3 text-right text-[#166534] dark:text-[#86EFAC] font-medium">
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

          {(showAll || activeTab === "distribution") && (
            <div className="space-y-6">
              {showAll && (
                <h3 className="font-isoko-display text-xl font-bold text-black dark:text-white pt-2 border-t border-[#E5EAE7] dark:border-[#2E3833]">
                  Livestock Distribution
                </h3>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-xl border border-[#DDE3DF] dark:border-[#2E3833] bg-white dark:bg-[#1D2421] p-5">
                  <p className="ppr-display text-3xl font-bold text-black dark:text-white tabular-nums">
                    {displayedDistributed.toLocaleString()}
                  </p>
                  <p className="text-xs font-medium text-black/70 dark:text-[#C4CEC8] mt-1">
                    Pigs distributed to families
                  </p>
                </div>
                <div className="rounded-xl border border-[#DDE3DF] dark:border-[#2E3833] bg-white dark:bg-[#1D2421] p-5">
                  <p className="ppr-display text-3xl font-bold text-black dark:text-white tabular-nums">
                    {cooperatives.length.toLocaleString()}
                  </p>
                  <p className="text-xs font-medium text-black/70 dark:text-[#C4CEC8] mt-1">
                    Active cooperatives
                  </p>
                </div>
                <div className="rounded-xl border border-[#DDE3DF] dark:border-[#2E3833] bg-white dark:bg-[#1D2421] p-5">
                  <p className="ppr-display text-3xl font-bold text-black dark:text-white tabular-nums">
                    {litterbornCount.toLocaleString()}
                  </p>
                  <p className="text-xs font-medium text-black/70 dark:text-[#C4CEC8] mt-1">
                    Piglets born across litters
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#DDE3DF] dark:border-[#2E3833] bg-white dark:bg-[#1D2421] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F4F6F5] dark:bg-[#252E2A] text-xs font-semibold uppercase tracking-wider text-black/75 dark:text-[#C4CEC8]">
                      <tr>
                        <th className="px-5 py-3.5">Cooperative</th>
                        <th className="px-5 py-3.5">Location</th>
                        <th className="px-5 py-3.5">Members</th>
                        <th className="px-5 py-3.5 text-right">Distributed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5EAE7] dark:divide-[#2E3833]">
                      {cooperatives.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-5 py-8 text-center text-sm text-black/70 dark:text-[#C4CEC8]">
                            Cooperative distribution records will appear here as distributions are logged.
                          </td>
                        </tr>
                      ) : (
                        cooperatives.map((c) => {
                          const loc = joinParts(c.district, c.sector, c.cell);
                          return (
                            <tr key={c.id} className="hover:bg-[#F7F9F8] dark:hover:bg-[#252E2A] transition-colors">
                              <td className="px-5 py-3.5 font-semibold text-black dark:text-white">
                                <button
                                  type="button"
                                  onClick={() => onSelectCooperative(c.id)}
                                  className="text-left text-[#166534] dark:text-[#86EFAC] hover:text-black dark:hover:text-white hover:underline cursor-pointer"
                                >
                                  {c.name}
                                </button>
                              </td>
                              <td className="px-5 py-3.5 text-black/70 dark:text-[#C4CEC8]">
                                {loc || "—"}
                              </td>
                              <td className="px-5 py-3.5 tabular-nums text-black dark:text-white">
                                {c.memberCount}
                              </td>
                              <td className="px-5 py-3.5 text-right font-semibold tabular-nums text-black dark:text-white">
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

          {(showAll || activeTab === "returns") && (
            <div className="space-y-6">
              {showAll && (
                <h3 className="font-isoko-display text-xl font-bold text-black dark:text-white pt-2 border-t border-[#E5EAE7] dark:border-[#2E3833]">
                  Revolving Pass-On Returns
                </h3>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-xl border border-[#DDE3DF] dark:border-[#2E3833] bg-white dark:bg-[#1D2421] p-5">
                  <p className="ppr-display text-3xl font-bold text-black dark:text-white tabular-nums">
                    {displayedReturned.toLocaleString()}
                  </p>
                  <p className="text-xs font-medium text-black/70 dark:text-[#C4CEC8] mt-1">
                    Pigs / piglets returned
                  </p>
                </div>
                <div className="rounded-xl border border-[#DDE3DF] dark:border-[#2E3833] bg-white dark:bg-[#1D2421] p-5">
                  <p className="ppr-display text-3xl font-bold text-[#166534] dark:text-[#86EFAC] tabular-nums">
                    {displayedReturned.toLocaleString()}
                  </p>
                  <p className="text-xs font-medium text-black/70 dark:text-[#C4CEC8] mt-1">
                    Returned into revolving cycle
                  </p>
                </div>
                <div className="rounded-xl border border-[#DDE3DF] dark:border-[#2E3833] bg-white dark:bg-[#1D2421] p-5">
                  <p className="ppr-display text-3xl font-bold text-black dark:text-white tabular-nums">
                    {displayedDistributed > 0
                      ? `${Math.min(100, Math.round((displayedReturned / displayedDistributed) * 100))}%`
                      : "0%"}
                  </p>
                  <p className="text-xs font-medium text-black/70 dark:text-[#C4CEC8] mt-1">
                    Program return rate
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#DDE3DF] dark:border-[#2E3833] bg-white dark:bg-[#1D2421] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F4F6F5] dark:bg-[#252E2A] text-xs font-semibold uppercase tracking-wider text-black/75 dark:text-[#C4CEC8]">
                      <tr>
                        <th className="px-5 py-3.5">Cooperative</th>
                        <th className="px-5 py-3.5">District</th>
                        <th className="px-5 py-3.5">Return Progress</th>
                        <th className="px-5 py-3.5 text-right">Returned</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5EAE7] dark:divide-[#2E3833]">
                      {cooperatives.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-5 py-8 text-center text-sm text-black/70 dark:text-[#C4CEC8]">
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
                            <tr key={c.id} className="hover:bg-[#F7F9F8] dark:hover:bg-[#252E2A] transition-colors">
                              <td className="px-5 py-3.5 font-semibold text-black dark:text-white">
                                <button
                                  type="button"
                                  onClick={() => onSelectCooperative(c.id)}
                                  className="text-left text-[#166534] dark:text-[#86EFAC] hover:text-black dark:hover:text-white hover:underline cursor-pointer"
                                >
                                  {c.name}
                                </button>
                              </td>
                              <td className="px-5 py-3.5 text-black/70 dark:text-[#C4CEC8]">
                                {c.district || c.cell || "—"}
                              </td>
                              <td className="px-5 py-3.5 min-w-[160px]">
                                <div className="flex items-center gap-2.5">
                                  <div className="h-2 flex-1 rounded-full bg-[#E5EAE7] dark:bg-[#2E3833] overflow-hidden">
                                    <div
                                      className="h-full rounded-full bg-[#1F7A4D] dark:bg-[#4ADE80]"
                                      style={{ width: `${pct}%` }}
                                    />
                                  </div>
                                  <span className="text-xs font-semibold tabular-nums text-black/75 dark:text-[#C4CEC8]">
                                    {pct}%
                                  </span>
                                </div>
                              </td>
                              <td className="px-5 py-3.5 text-right font-semibold tabular-nums text-black dark:text-white">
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

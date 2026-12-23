"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Camera,
  GitBranch,
  MapPin,
  Search,
  Users,
} from "lucide-react";
import type {
  PublicCooperativeSummary,
  PublicFamilySummary,
  PublicLocationDistrict,
} from "./public-data";
import { SafePublicImage } from "./ImageUnavailableCard";

// Approximate SVG coordinates inside viewBox="0 0 600 500" for Rwanda's 30 districts
const RWANDA_DISTRICT_COORDS: Record<
  string,
  { x: number; y: number; province: string }
> = {
  // Kigali City
  nyarugenge: { x: 292, y: 245, province: "Kigali City" },
  gasabo: { x: 314, y: 224, province: "Kigali City" },
  kicukiro: { x: 314, y: 256, province: "Kigali City" },
  // Northern Province
  musanze: { x: 212, y: 120, province: "Northern Province" },
  burera: { x: 252, y: 100, province: "Northern Province" },
  gakenke: { x: 248, y: 162, province: "Northern Province" },
  rulindo: { x: 294, y: 168, province: "Northern Province" },
  gicumbi: { x: 342, y: 142, province: "Northern Province" },
  // Western Province
  rubavu: { x: 146, y: 145, province: "Western Province" },
  nyabihu: { x: 174, y: 158, province: "Western Province" },
  ngororero: { x: 196, y: 202, province: "Western Province" },
  rutsiro: { x: 154, y: 208, province: "Western Province" },
  karongi: { x: 142, y: 266, province: "Western Province" },
  nyamasheke: { x: 112, y: 332, province: "Western Province" },
  rusizi: { x: 76, y: 382, province: "Western Province" },
  // Southern Province
  muhanga: { x: 244, y: 244, province: "Southern Province" },
  kamonyi: { x: 274, y: 260, province: "Southern Province" },
  ruhango: { x: 244, y: 290, province: "Southern Province" },
  nyanza: { x: 248, y: 330, province: "Southern Province" },
  huye: { x: 236, y: 374, province: "Southern Province" },
  gisagara: { x: 272, y: 382, province: "Southern Province" },
  nyamagabe: { x: 186, y: 334, province: "Southern Province" },
  nyaruguru: { x: 198, y: 392, province: "Southern Province" },
  // Eastern Province
  nyagatare: { x: 422, y: 102, province: "Eastern Province" },
  gatsibo: { x: 416, y: 168, province: "Eastern Province" },
  kayonza: { x: 438, y: 224, province: "Eastern Province" },
  rwamagana: { x: 374, y: 238, province: "Eastern Province" },
  bugesera: { x: 340, y: 306, province: "Eastern Province" },
  ngoma: { x: 410, y: 308, province: "Eastern Province" },
  kirehe: { x: 468, y: 320, province: "Eastern Province" },
};

function getDistrictCoord(name: string, fallbackIndex: number) {
  const key = name.trim().toLowerCase();
  if (RWANDA_DISTRICT_COORDS[key]) return RWANDA_DISTRICT_COORDS[key];
  const col = fallbackIndex % 4;
  const row = Math.floor(fallbackIndex / 4);
  return {
    x: 240 + col * 42,
    y: 210 + row * 38,
    province: "Rwanda",
  };
}

type InspectorTab = "sectors" | "community" | "photos";

export default function RwandaLocationsExplorer({
  locations,
  cooperatives,
  families,
}: {
  locations: PublicLocationDistrict[];
  cooperatives: PublicCooperativeSummary[];
  families: PublicFamilySummary[];
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activityFilter, setActivityFilter] = useState<"active" | "all">("active");
  const [selectedDistrictSlug, setSelectedDistrictSlug] = useState<string>(
    locations[0]?.slug || ""
  );
  const [selectedSectorId, setSelectedSectorId] = useState<string | null>(null);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("sectors");

  const filteredLocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return locations.filter((loc) => {
      if (
        activityFilter === "active" &&
        loc.beneficiariesCount === 0 &&
        loc.cooperativesCount === 0 &&
        loc.sectorCount === 0
      ) {
        return false;
      }
      if (!q) return true;
      const inDistrict = loc.name.toLowerCase().includes(q);
      const inSector = loc.sectors.some(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.cells.some(
            (c) =>
              c.name.toLowerCase().includes(q) ||
              c.villages.some((v) => v.name.toLowerCase().includes(q))
          )
      );
      return inDistrict || inSector;
    });
  }, [locations, searchQuery, activityFilter]);

  const activeDistrict = useMemo(() => {
    return (
      locations.find((l) => l.slug === selectedDistrictSlug) ||
      filteredLocations[0] ||
      locations[0] ||
      null
    );
  }, [locations, filteredLocations, selectedDistrictSlug]);

  const districtCooperatives = useMemo(() => {
    if (!activeDistrict) return [];
    const target = activeDistrict.name.toLowerCase();
    return cooperatives.filter(
      (c) => (c.districtName || "").toLowerCase() === target
    );
  }, [activeDistrict, cooperatives]);

  const districtFamilies = useMemo(() => {
    if (!activeDistrict) return [];
    const target = activeDistrict.name.toLowerCase();
    return families.filter((f) => (f.districtName || "").toLowerCase() === target);
  }, [activeDistrict, families]);

  const activeSector = useMemo(() => {
    if (!activeDistrict) return null;
    if (selectedSectorId) {
      const found = activeDistrict.sectors.find((s) => s.id === selectedSectorId);
      if (found) return found;
    }
    return activeDistrict.sectors[0] || null;
  }, [activeDistrict, selectedSectorId]);

  const handleSelectDistrict = (slug: string) => {
    setSelectedDistrictSlug(slug);
    setSelectedSectorId(null);
  };

  if (locations.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-10 text-center text-sm text-zinc-500">
        Operational location records are currently being updated.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Compact Search, Dropdown & Filter Controls */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#475569]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search district, sector, cell..."
              aria-label="Search Rwanda project locations"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white py-2 pl-9 pr-3 text-sm text-[#101827] placeholder:text-[#64748B] focus:border-[#FF8A00] focus:outline-none"
            />
          </div>

          <select
            aria-label="Jump to district"
            value={activeDistrict?.slug || ""}
            onChange={(e) => handleSelectDistrict(e.target.value)}
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm font-medium text-[#101827] focus:border-[#FF8A00] focus:outline-none cursor-pointer"
          >
            {filteredLocations.map((loc) => (
              <option key={loc.id} value={loc.slug}>
                {loc.name} ({loc.beneficiariesCount} families)
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setActivityFilter("active")}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activityFilter === "active"
                  ? "bg-[#101827] text-white"
                  : "text-[#475569] hover:text-[#101827]"
              }`}
            >
              Active Areas
            </button>
            <button
              type="button"
              onClick={() => setActivityFilter("all")}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activityFilter === "all"
                  ? "bg-[#101827] text-white"
                  : "text-[#475569] hover:text-[#101827]"
              }`}
            >
              All ({locations.length})
            </button>
          </div>

          <Link
            href="/locations"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#101827] hover:border-[#FF8A00] transition-colors whitespace-nowrap"
          >
            <span>Full Directory</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#FF8A00]" />
          </Link>
        </div>
      </div>

      {/* Interactive Map + Progressive Disclosure District Panel */}
      <div className="grid gap-6 lg:grid-cols-12 items-stretch">
        {/* Left: Interactive Rwanda SVG Map + Compact District Selector */}
        <div className="lg:col-span-6 flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F1F5F9]">
              <h3 className="text-sm font-semibold text-[#101827]">
                Select a District on the Rwanda Map
              </h3>
              <span className="text-xs font-medium text-[#475569] tabular-nums shrink-0">
                {filteredLocations.length} shown
              </span>
            </div>

            <div className="mt-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
              <svg
                viewBox="0 0 560 460"
                role="img"
                aria-label="Interactive map of Rwanda project districts"
                className="w-full h-auto max-h-[300px]"
              >
                <path
                  d="M170,84 L232,74 L288,82 L352,70 L424,62 L456,104 L468,164 L492,226 L486,312 L462,368 L412,356 L362,352 L322,362 L286,412 L222,424 L162,414 L92,418 L60,382 L88,334 L112,282 L116,222 L120,164 L144,116 Z"
                  fill="#FFFFFF"
                  stroke="#CBD5E1"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M78,365 C98,312 104,242 124,158 C108,162 86,204 72,272 C64,312 68,348 78,365 Z"
                  fill="#E2E8F0"
                  opacity="0.75"
                />
                <path
                  d="M286,206 L336,214 L344,268 L286,272 Z"
                  fill="#F1F5F9"
                  stroke="#CBD5E1"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />

                <text x="232" y="138" fontSize="10" fill="#64748B" fontWeight="600">
                  NORTHERN
                </text>
                <text x="382" y="198" fontSize="10" fill="#64748B" fontWeight="600">
                  EASTERN
                </text>
                <text x="195" y="318" fontSize="10" fill="#64748B" fontWeight="600">
                  SOUTHERN
                </text>
                <text x="116" y="254" fontSize="10" fill="#64748B" fontWeight="600">
                  WEST
                </text>
                <text x="292" y="242" fontSize="9" fill="#475569" fontWeight="700">
                  KIGALI
                </text>

                {Object.entries(RWANDA_DISTRICT_COORDS).map(([key, coord]) => {
                  const matched = locations.find(
                    (l) => l.name.trim().toLowerCase() === key
                  );
                  if (matched) return null;
                  return (
                    <circle
                      key={key}
                      cx={coord.x}
                      cy={coord.y}
                      r={3.5}
                      fill="#CBD5E1"
                    />
                  );
                })}

                {locations.map((loc, idx) => {
                  const coord = getDistrictCoord(loc.name, idx);
                  const isSelected = activeDistrict?.slug === loc.slug;
                  const hasActivity =
                    loc.beneficiariesCount > 0 ||
                    loc.cooperativesCount > 0 ||
                    loc.sectorCount > 0;
                  return (
                    <g
                      key={loc.id}
                      onClick={() => handleSelectDistrict(loc.slug)}
                      className="cursor-pointer"
                    >
                      {isSelected && (
                        <circle
                          cx={coord.x}
                          cy={coord.y}
                          r={15}
                          fill="#FF8A00"
                          opacity="0.28"
                        />
                      )}
                      <circle
                        cx={coord.x}
                        cy={coord.y}
                        r={isSelected ? 8.5 : hasActivity ? 6.5 : 4.5}
                        fill={
                          isSelected
                            ? "#101827"
                            : hasActivity
                            ? "#FF8A00"
                            : "#94A3B8"
                        }
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />
                      {(isSelected || hasActivity) && (
                        <text
                          x={coord.x}
                          y={coord.y - 11}
                          textAnchor="middle"
                          fontSize={isSelected ? "11" : "9.5"}
                          fontWeight={isSelected ? "700" : "600"}
                          fill={isSelected ? "#101827" : "#475569"}
                        >
                          {loc.name}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {filteredLocations.slice(0, 8).map((loc) => {
              const selected = activeDistrict?.slug === loc.slug;
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => handleSelectDistrict(loc.slug)}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    selected
                      ? "bg-[#101827] text-white"
                      : "border border-[#E2E8F0] bg-[#F1F5F9] text-[#101827] hover:border-[#FF8A00] hover:bg-white"
                  }`}
                >
                  <MapPin className={`h-3 w-3 shrink-0 ${selected ? "text-[#FF8A00]" : "text-[#B85400]"}`} />
                  <span>{loc.name}</span>
                </button>
              );
            })}
            {filteredLocations.length > 8 && (
              <Link
                href="/locations"
                className="inline-flex items-center px-2.5 py-1 text-xs font-semibold text-[#B85400] hover:underline"
              >
                +{filteredLocations.length - 8} more
              </Link>
            )}
          </div>
        </div>

        {/* Right: Active District Progressive-Disclosure Inspector */}
        <div className="lg:col-span-6 flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
          {activeDistrict ? (
            <div className="space-y-5">
              {/* District Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                <div>
                  <div className="text-xs font-medium text-[#475569]">
                    {activeDistrict.sectorCount} Sectors &middot; {activeDistrict.cellCount} Cells
                    &middot; {activeDistrict.villageCount} Villages
                  </div>
                  <h3 className="mt-0.5 text-2xl font-bold tracking-tight text-[#101827]">
                    {activeDistrict.name} District
                  </h3>
                </div>

                <Link
                  href={`/locations/${activeDistrict.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#101827] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1F2937] transition-colors shrink-0"
                >
                  <span>Explore {activeDistrict.name}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#FF8A00]" />
                </Link>
              </div>

              {/* Compact 4-Metric Hairline Strip */}
              <div className="grid grid-cols-4 divide-x divide-[#E2E8F0] rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] py-2.5 text-center">
                <div>
                  <div className="text-base font-bold text-[#101827] tabular-nums">
                    {activeDistrict.beneficiariesCount.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-[#475569]">Families</div>
                </div>
                <div>
                  <div className="text-base font-bold text-[#101827] tabular-nums">
                    {activeDistrict.cooperativesCount.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-[#475569]">Coops</div>
                </div>
                <div>
                  <div className="text-base font-bold text-[#101827] tabular-nums">
                    {activeDistrict.distributionsCount.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-[#475569]">Distributed</div>
                </div>
                <div>
                  <div className="text-base font-bold text-[#101827] tabular-nums">
                    {activeDistrict.returnsCount.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-[#475569]">Returned</div>
                </div>
              </div>

              {/* Progressive Disclosure Tabs */}
              <div className="flex items-center gap-1 rounded-lg bg-[#F1F5F9] p-1">
                <button
                  type="button"
                  onClick={() => setInspectorTab("sectors")}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    inspectorTab === "sectors"
                      ? "bg-white text-[#101827] shadow-xs"
                      : "text-[#475569] hover:text-[#101827]"
                  }`}
                >
                  <GitBranch className="h-3.5 w-3.5 text-[#B85400]" />
                  <span>Sectors ({activeDistrict.sectors.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInspectorTab("community")}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    inspectorTab === "community"
                      ? "bg-white text-[#101827] shadow-xs"
                      : "text-[#475569] hover:text-[#101827]"
                  }`}
                >
                  <Users className="h-3.5 w-3.5 text-[#B85400]" />
                  <span>
                    Groups &amp; Families ({districtCooperatives.length + districtFamilies.length})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setInspectorTab("photos")}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    inspectorTab === "photos"
                      ? "bg-white text-[#101827] shadow-xs"
                      : "text-[#475569] hover:text-[#101827]"
                  }`}
                >
                  <Camera className="h-3.5 w-3.5 text-[#B85400]" />
                  <span>Photos ({activeDistrict.photos.length})</span>
                </button>
              </div>

              {/* Tab Content */}
              {inspectorTab === "sectors" && (
                <div className="space-y-3">
                  {activeDistrict.sectors.length === 0 ? (
                    <p className="rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-4 text-xs text-[#475569]">
                      Sector breakdowns for {activeDistrict.name} are linked directly within beneficiary records.
                    </p>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label
                          htmlFor="sector-select"
                          className="text-xs font-semibold text-[#475569]"
                        >
                          Select Sector
                        </label>
                        <select
                          id="sector-select"
                          value={activeSector?.id || ""}
                          onChange={(e) => setSelectedSectorId(e.target.value)}
                          className="rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] px-3 py-1.5 text-xs font-semibold text-[#101827] focus:border-[#FF8A00] focus:outline-none cursor-pointer"
                        >
                          {activeDistrict.sectors.map((sec) => (
                            <option key={sec.id} value={sec.id}>
                              {sec.name} ({sec.cells.length} cells)
                            </option>
                          ))}
                        </select>
                      </div>

                      {activeSector && (
                        <div className="rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-3.5 space-y-2.5">
                          <div className="flex items-center justify-between text-xs font-semibold text-[#101827]">
                            <span>{activeSector.name} Sector &mdash; Cells &amp; Villages</span>
                            <span className="text-[#475569] font-normal">
                              {activeSector.cells.length} cells
                            </span>
                          </div>
                          {activeSector.cells.length === 0 ? (
                            <p className="text-xs text-[#475569]">
                              No cells listed under this sector yet.
                            </p>
                          ) : (
                            <div className="grid gap-2 sm:grid-cols-2">
                              {activeSector.cells.slice(0, 4).map((cell) => (
                                <div
                                  key={cell.id}
                                  className="rounded-md border border-[#E2E8F0] bg-white px-3 py-2"
                                >
                                  <div className="text-xs font-semibold text-[#101827]">
                                    {cell.name} Cell
                                  </div>
                                  <div className="mt-0.5 text-[11px] text-[#475569] truncate">
                                    {cell.villages.length > 0
                                      ? cell.villages.map((v) => v.name).join(", ")
                                      : "Cell community operations"}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {inspectorTab === "community" && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-3.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#101827] mb-2">
                      <Building2 className="h-3.5 w-3.5 text-[#B85400]" />
                      <span>Local Cooperatives</span>
                    </div>
                    {districtCooperatives.length === 0 ? (
                      <p className="text-xs text-[#475569]">
                        No cooperatives linked to {activeDistrict.name} yet.
                      </p>
                    ) : (
                      <ul className="space-y-1.5">
                        {districtCooperatives.slice(0, 4).map((coop) => (
                          <li key={coop.id}>
                            <Link
                              href={`/cooperatives/${coop.id}`}
                              className="flex items-center justify-between text-xs font-medium text-[#101827] hover:text-[#B85400] hover:underline"
                            >
                              <span className="truncate">{coop.name}</span>
                              <span className="text-[#475569] shrink-0 ml-2">
                                {coop.cellName}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-3.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#101827] mb-2">
                      <Users className="h-3.5 w-3.5 text-[#B85400]" />
                      <span>Supported Families</span>
                    </div>
                    {districtFamilies.length === 0 ? (
                      <p className="text-xs text-[#475569]">
                        No supported family statistics linked to {activeDistrict.name} yet.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        <div className="grid grid-cols-3 gap-2 text-center">
                          <div className="rounded-md border border-[#E2E8F0] bg-white p-2">
                            <div className="text-sm font-bold text-[#101827] tabular-nums">
                              {districtFamilies.length}
                            </div>
                            <div className="text-[10px] text-[#475569]">Families</div>
                          </div>
                          <div className="rounded-md border border-[#E2E8F0] bg-white p-2">
                            <div className="text-sm font-bold text-[#B85400] tabular-nums">
                              {districtFamilies.reduce((s, f) => s + f.distributionsCount, 0)}
                            </div>
                            <div className="text-[10px] text-[#475569]">Pigs</div>
                          </div>
                          <div className="rounded-md border border-[#E2E8F0] bg-white p-2">
                            <div className="text-sm font-bold text-[#101827] tabular-nums">
                              {districtFamilies.reduce((s, f) => s + f.returnsCount, 0)}
                            </div>
                            <div className="text-[10px] text-[#475569]">Returned</div>
                          </div>
                        </div>
                        <Link
                          href="/beneficiaries"
                          className="inline-flex items-center text-xs font-semibold text-[#B85400] hover:underline"
                        >
                          View visual statistics &rarr;
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {inspectorTab === "photos" && (
                <div>
                  {activeDistrict.photos.length === 0 ? (
                    <div className="rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-6 text-center text-xs text-[#475569]">
                      No district-tagged field photographs uploaded yet. Browse our full gallery for all field photography.
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2.5">
                      {activeDistrict.photos.slice(0, 3).map((photo) => (
                        <div
                          key={photo.id}
                          className="aspect-[4/3] overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#F1F5F9]"
                        >
                          <SafePublicImage
                            src={photo.imageUrl}
                            alt={photo.title}
                            loading="lazy"
                            fallbackLabel={photo.title}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

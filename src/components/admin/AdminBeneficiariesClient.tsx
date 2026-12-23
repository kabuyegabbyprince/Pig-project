"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Crown,
  Filter,
  MapPin,
  Phone,
  Search,
  Shield,
  Users,
} from "lucide-react";
import type { EnrichedBeneficiaryRow } from "@/lib/workbook-queries";

function maskNationalId(nid: string | null | undefined): string {
  if (!nid) return "Not provided";
  const trimmed = nid.trim();
  if (trimmed.length <= 6) return "••••••";
  return `${trimmed.substring(0, 5)}••••••${trimmed.substring(trimmed.length - 2)}`;
}

const PAGE_SIZE = 20;

export function AdminBeneficiariesClient({
  beneficiaries,
  isSuperAdmin,
}: {
  beneficiaries: EnrichedBeneficiaryRow[];
  isSuperAdmin: boolean;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [areaFilter, setAreaFilter] = useState("");
  const [cellFilter, setCellFilter] = useState("");
  const [villageFilter, setVillageFilter] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [coopFilter, setCoopFilter] = useState("");
  const [page, setPage] = useState(1);

  const areaOptions = useMemo(
    () =>
      Array.from(
        new Set(beneficiaries.map((b) => b.projectArea).filter((v): v is string => Boolean(v)))
      ).sort(),
    [beneficiaries]
  );

  const cellOptions = useMemo(
    () =>
      Array.from(
        new Set(beneficiaries.map((b) => b.cellStr).filter((v): v is string => Boolean(v)))
      ).sort(),
    [beneficiaries]
  );

  const villageOptions = useMemo(
    () =>
      Array.from(
        new Set(
          beneficiaries
            .filter((b) => (!areaFilter || b.projectArea === areaFilter) && (!cellFilter || b.cellStr === cellFilter))
            .map((b) => b.villageStr)
            .filter((v): v is string => Boolean(v))
        )
      ).sort(),
    [beneficiaries, areaFilter, cellFilter]
  );

  const coopOptions = useMemo(
    () =>
      Array.from(
        new Set(
          beneficiaries
            .map((b) => b.savingsGroup || b.rawCooperativeName)
            .filter((v): v is string => Boolean(v))
        )
      ).sort(),
    [beneficiaries]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return beneficiaries.filter((b) => {
      if (areaFilter && b.projectArea !== areaFilter) return false;
      if (cellFilter && b.cellStr !== cellFilter) return false;
      if (villageFilter && b.villageStr !== villageFilter) return false;
      if (genderFilter === "__BLANK__") {
        if (b.gender) return false;
      } else if (genderFilter && b.gender !== genderFilter) {
        return false;
      }
      if (coopFilter === "__BLANK__") {
        if (b.savingsGroup || b.rawCooperativeName) return false;
      } else if (
        coopFilter &&
        b.savingsGroup !== coopFilter &&
        b.rawCooperativeName !== coopFilter
      ) {
        return false;
      }

      if (!q) return true;
      const haystack = [
        b.fullName,
        b.beneficiaryNumber,
        isSuperAdmin ? b.nationalId : null,
        b.phone,
        b.iherena,
        b.projectArea,
        b.districtStr,
        b.sectorStr,
        b.cellStr,
        b.villageStr,
        b.savingsGroup,
        b.rawCooperativeName,
        b.executiveTeam,
        b.sourceRow ? `row ${b.sourceRow}` : null,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [
    beneficiaries,
    searchQuery,
    areaFilter,
    cellFilter,
    villageFilter,
    genderFilter,
    coopFilter,
    isSuperAdmin,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const resetFilters = () => {
    setSearchQuery("");
    setAreaFilter("");
    setCellFilter("");
    setVillageFilter("");
    setGenderFilter("");
    setCoopFilter("");
    setPage(1);
  };

  return (
    <div className="bg-white shadow-sm rounded-xl border border-[#d9e1d8] overflow-hidden">
      <div className="border-b border-[#d9e1d8] p-4 space-y-3">
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
          <div className="relative w-full max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-[#9db0a4]" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, ID, IHERENA, village, cell, or cooperative..."
              className="block w-full pl-9 pr-3 py-2 border border-[#d9e1d8] rounded-lg focus:ring-2 focus:ring-[#2c5a43] focus:border-[#2c5a43] text-sm bg-[#f2f5f0] text-[#1c2b23]"
            />
          </div>
          <div className="flex items-center gap-2 text-xs text-[#5d6e64] bg-[#f2f5f0] px-3 py-1.5 rounded-lg border border-[#d9e1d8]">
            <Shield className="h-3.5 w-3.5 text-[#2c5a43]" />
            <span>
              {isSuperAdmin
                ? "Super Admin View: Full 16-digit National IDs authorized"
                : "Privacy Protection: National IDs masked for staff role"}
            </span>
          </div>
        </div>

        {/* Multi-column filters */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-1">
          <select
            value={areaFilter}
            onChange={(e) => {
              setAreaFilter(e.target.value);
              setVillageFilter("");
              setPage(1);
            }}
            aria-label="Filter by Project Area"
            className="border border-[#d9e1d8] rounded-lg px-2.5 py-1.5 text-xs bg-white text-[#1c2b23]"
          >
            <option value="">All Project Areas ({areaOptions.length})</option>
            {areaOptions.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>

          <select
            value={cellFilter}
            onChange={(e) => {
              setCellFilter(e.target.value);
              setVillageFilter("");
              setPage(1);
            }}
            aria-label="Filter by Cell"
            className="border border-[#d9e1d8] rounded-lg px-2.5 py-1.5 text-xs bg-white text-[#1c2b23]"
          >
            <option value="">All Cells ({cellOptions.length})</option>
            {cellOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={villageFilter}
            onChange={(e) => {
              setVillageFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by Village"
            className="border border-[#d9e1d8] rounded-lg px-2.5 py-1.5 text-xs bg-white text-[#1c2b23]"
          >
            <option value="">All Villages ({villageOptions.length})</option>
            {villageOptions.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>

          <select
            value={genderFilter}
            onChange={(e) => {
              setGenderFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by Gender"
            className="border border-[#d9e1d8] rounded-lg px-2.5 py-1.5 text-xs bg-white text-[#1c2b23]"
          >
            <option value="">All Genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="__BLANK__">Not Stated (Blank)</option>
          </select>

          <select
            value={coopFilter}
            onChange={(e) => {
              setCoopFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by Cooperative"
            className="border border-[#d9e1d8] rounded-lg px-2.5 py-1.5 text-xs bg-white text-[#1c2b23]"
          >
            <option value="">All Cooperatives</option>
            {coopOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
            <option value="__BLANK__">Blank in Source (88)</option>
          </select>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center justify-center gap-1.5 border border-[#d9e1d8] rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#5d6e64] hover:bg-[#f2f5f0]"
          >
            <Filter className="h-3.5 w-3.5" />
            <span>Reset ({filtered.length}/{beneficiaries.length})</span>
          </button>
        </div>
      </div>

      {pageItems.length > 0 ? (
        <>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#d9e1d8]">
              <thead className="bg-[#f2f5f0]">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#5d6e64] uppercase tracking-wider">
                    Beneficiary &amp; Source
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#5d6e64] uppercase tracking-wider">
                    National ID &amp; IHERENA
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#5d6e64] uppercase tracking-wider">
                    Area &amp; Location
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#5d6e64] uppercase tracking-wider">
                    Gender &amp; Cooperative
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[#5d6e64] uppercase tracking-wider">
                    Status &amp; Fund
                  </th>
                  <th className="relative px-4 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-[#d9e1d8]">
                {pageItems.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-9 w-9 rounded-full bg-[#e4ede6] flex items-center justify-center text-[#2c5a43] text-sm font-bold">
                          {b.fullName.charAt(0)}
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-medium text-[#1c2b23] flex items-center gap-1.5">
                            <span>{b.fullName}</span>
                            {b.isCooperativeLeader && (
                              <Crown className="h-3.5 w-3.5 text-[#FF8A00]" />
                            )}
                          </div>
                          <div className="text-xs font-mono text-[#5d6e64] flex flex-wrap items-center gap-1.5">
                            <span>{b.beneficiaryNumber}</span>
                            {b.sourceRow != null && (
                              <span className="bg-[#f2f5f0] border border-[#d9e1d8] px-1.5 py-0.2 rounded text-[11px]">
                                Row {b.sourceRow} · S/N {b.sourceSn ?? "—"}
                              </span>
                            )}
                          </div>
                          {b.phone && (
                            <div className="text-xs text-[#5d6e64] flex items-center mt-0.5 font-mono">
                              <Phone className="h-3 w-3 mr-1 text-[#9db0a4]" />
                              {b.phone}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="text-xs font-mono bg-[#f2f5f0] px-2 py-1 rounded border border-[#d9e1d8] text-[#1c2b23] inline-block">
                        {isSuperAdmin && b.nationalId
                          ? b.nationalId
                          : maskNationalId(b.nationalId)}
                      </div>
                      <div className="text-[11px] font-mono text-[#5d6e64] mt-1">
                        IHERENA: {b.iherena || "—"}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="text-sm text-[#1c2b23] flex items-center">
                        <MapPin className="h-3.5 w-3.5 mr-1 text-[#2c5a43]" />
                        {b.projectArea || b.districtStr || "Not stated"}
                      </div>
                      <div className="text-xs text-[#5d6e64]">
                        {[
                          b.cellStr ? `Cell: ${b.cellStr}` : null,
                          b.villageStr ? `Vil: ${b.villageStr}` : null,
                          b.districtStr && b.districtStr !== b.projectArea ? b.districtStr : null,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "Blank in source"}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs">
                      <div className="font-medium text-[#1c2b23]">
                        {b.gender || <span className="text-amber-700">Not stated</span>}
                      </div>
                      <div className="text-[#5d6e64] mt-0.5">
                        {b.savingsGroup || b.rawCooperativeName || (
                          <span className="italic text-[#9db0a4]">Blank in source</span>
                        )}
                      </div>
                      {b.executiveTeam && (
                        <div className="text-[11px] text-[#2c5a43] font-medium mt-0.5">
                          Exec: {b.executiveTeam}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs">
                      <span
                        className={`px-2 py-0.5 inline-flex text-[11px] font-semibold rounded-full ${
                          b.status === "ACTIVE"
                            ? "bg-[#e4ede6] text-[#2c5a43]"
                            : "bg-orange-50 text-[#B85400]"
                        }`}
                      >
                        {b.status.replace(/_/g, " ")}
                      </span>
                      <div className="text-[#5d6e64] mt-1">
                        Pigs: <span className="font-semibold text-[#1c2b23]">{b.distributedPigs}</span> · Ret:{" "}
                        <span className="font-semibold text-[#2c5a43]">{b.returnedPiglets}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-right text-sm font-medium">
                      <Link
                        href={`/dashboard/admin/beneficiaries/${b.id}`}
                        prefetch={false}
                        className="text-[#FF8A00] hover:text-[#101827] font-semibold text-xs"
                      >
                        Profile →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row items-center justify-between border-t border-[#d9e1d8] px-4 py-3 bg-[#f2f5f0]/60 text-xs text-[#5d6e64] gap-2">
            <div>
              Showing {(safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} beneficiaries
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#d9e1d8] bg-white px-2.5 py-1 font-medium disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <span className="font-mono">
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#d9e1d8] bg-white px-2.5 py-1 font-medium disabled:opacity-40"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="p-6 text-center sm:p-12">
          <Users className="mx-auto h-12 w-12 text-[#9db0a4] mb-4" />
          <h3 className="text-lg font-medium text-[#1c2b23] mb-1">
            No beneficiaries match current filters
          </h3>
          <p className="text-sm text-[#5d6e64] mb-4">
            Try clearing your search query or adjusting the project area, cell, village, or cooperative filter.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-[#2c5a43] hover:bg-[#1c2b23]"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Search, Users, X } from "lucide-react";
import type { PublicFamilySummary } from "./public-data";

export type FallbackMemberUser = {
  id: string;
  name: string;
  role: string;
  districtName: string | null;
  sectorName: string | null;
  cellName: string | null;
  villageName: string | null;
};

export default function CooperativeBeneficiariesSection({
  beneficiaries,
  memberUsers,
  cooperativeName,
  cellName,
}: {
  beneficiaries: PublicFamilySummary[];
  memberUsers: FallbackMemberUser[];
  cooperativeName: string;
  cellName: string;
}) {
  const [query, setQuery] = useState("");
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const trimmed = query.trim().toLowerCase();

  const filteredBeneficiaries = useMemo(() => {
    if (!trimmed) return beneficiaries;
    return beneficiaries.filter((fam) => {
      const haystack = [
        fam.fullName,
        fam.villageName || "",
        fam.cellName || "",
        fam.sectorName || "",
        fam.districtName || "",
        fam.statusLabel,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(trimmed);
    });
  }, [beneficiaries, trimmed]);

  const filteredMembers = useMemo(() => {
    if (beneficiaries.length > 0) return [];
    if (!trimmed) return memberUsers;
    return memberUsers.filter((m) => {
      const haystack = [
        m.name,
        m.villageName || "",
        m.cellName || "",
        m.sectorName || "",
        m.districtName || "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(trimmed);
    });
  }, [beneficiaries.length, memberUsers, trimmed]);

  return (
    <section
      id="beneficiaries"
      className="rounded-2xl border border-[#E2E8F0] bg-[#F1F5F9] p-6 sm:p-8 space-y-6"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B85400]">
            Cooperative Beneficiaries
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#101827] sm:text-2xl">
            Families Raising Pigs in {cooperativeName}
          </h2>
          <p className="mt-1 text-xs text-[#475569]">
            Search households by name or village to inspect allocations, returns, and
            current program progress.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#475569]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search beneficiary or village..."
            aria-label="Search cooperative beneficiaries by name or village"
            className="w-full rounded-lg border border-[#E2E8F0] bg-white py-2.5 pl-9 pr-9 text-xs sm:text-sm text-[#101827] placeholder:text-[#64748B] focus:border-[#FF8A00] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear beneficiary search"
              onClick={() => setQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#475569] hover:text-[#101827] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {beneficiaries.length === 0 && memberUsers.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#475569]">
          Beneficiary households in {cooperativeName} are managed at cell level and will
          appear here as public household records become active.
        </div>
      ) : beneficiaries.length > 0 ? (
        filteredBeneficiaries.length === 0 ? (
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#475569]">
            No beneficiaries match &ldquo;{query}&rdquo; in {cooperativeName}.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredBeneficiaries.map((fam) => {
              const villageLabel =
                fam.villageName || fam.cellName || fam.districtName || cellName;
              const isBroken = Boolean(brokenImages[fam.id]);

              return (
                <Link
                  key={fam.id}
                  href={`/beneficiaries/${fam.id}`}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white transition-colors hover:border-[#FF8A00]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F1F5F9]">
                    {fam.photoUrl && !isBroken ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={fam.photoUrl}
                        alt={fam.fullName}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [fam.id]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#475569]">
                        <Users className="h-8 w-8" />
                        <span className="text-xs font-medium">Beneficiary Household</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 text-[#475569] truncate">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#B85400]" />
                        <span className="truncate">{villageLabel}</span>
                      </span>
                      <span className="shrink-0 rounded-md bg-[#FFF4E5] px-2 py-0.5 text-[11px] font-semibold text-[#B85400]">
                        {fam.statusLabel}
                      </span>
                    </div>

                    <h3 className="mt-2 text-base font-bold text-[#101827] group-hover:text-[#B85400]">
                      {fam.fullName}
                    </h3>

                    <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg bg-[#F1F5F9] p-2.5 text-center">
                      <div>
                        <div className="text-sm font-bold text-[#101827] tabular-nums">
                          {fam.distributionsCount}
                        </div>
                        <div className="text-[11px] text-[#475569]">Pigs Received</div>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-[#101827] tabular-nums">
                          {fam.returnsCount}
                        </div>
                        <div className="text-[11px] text-[#475569]">Pigs Returned</div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-end text-xs font-semibold text-[#B85400]">
                      <span>View Family Profile</span>
                      <ArrowRight className="ml-1 h-3.5 w-3.5" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )
      ) : filteredMembers.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#475569]">
          No members match &ldquo;{query}&rdquo; in {cooperativeName}.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMembers.map((m) => (
            <div
              key={m.id}
              className="flex items-center gap-3.5 rounded-xl border border-[#E2E8F0] bg-white p-4"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#101827] text-sm font-bold text-[#FF8A00]">
                {m.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-[#101827]">{m.name}</div>
                <div className="truncate text-xs text-[#475569]">
                  {[m.villageName, m.cellName, m.sectorName, m.districtName]
                    .filter(Boolean)
                    .join(", ") || `${cellName} Cell`}
                </div>
                <div className="mt-0.5 text-[11px] font-semibold text-[#B85400]">
                  {m.role === "COOPERATIVE_LEADER" ? "Cooperative Leader" : "Active Member"}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

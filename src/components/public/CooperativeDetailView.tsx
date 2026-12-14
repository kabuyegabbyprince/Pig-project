"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, ShieldCheck } from "lucide-react";
import type {
  PublicBeneficiarySummary,
  PublicCooperativeSummary,
} from "@/lib/public-portal-types";

const TABS = [
  "Overview",
  "Beneficiaries",
  "Pig Distribution",
  "Pig Returns",
  "Leadership",
  "Activity",
] as const;

type CoopTab = (typeof TABS)[number];

interface CooperativeDetailViewProps {
  cooperative: PublicCooperativeSummary;
  beneficiaries: PublicBeneficiarySummary[];
  onBack: () => void;
  onSelectBeneficiary: (beneficiaryId: string) => void;
}

function formatShortDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

function joinLocationParts(...parts: Array<string | null | undefined>): string {
  return parts
    .map((p) => (p ?? "").trim())
    .filter(Boolean)
    .join(" · ");
}

export function CooperativeDetailView({
  cooperative,
  beneficiaries,
  onBack,
  onSelectBeneficiary,
}: CooperativeDetailViewProps) {
  const [activeTab, setActiveTab] = useState<CoopTab>("Overview");

  const coopBeneficiaries = useMemo(
    () => beneficiaries.filter((b) => b.cooperativeId === cooperative.id),
    [beneficiaries, cooperative.id]
  );

  const returnProgress = useMemo(() => {
    if (cooperative.pigsReceived <= 0) return 0;
    return Math.min(
      100,
      Math.round((cooperative.pigsReturned / cooperative.pigsReceived) * 100)
    );
  }, [cooperative.pigsReceived, cooperative.pigsReturned]);

  const fullLocation = joinLocationParts(
    cooperative.district,
    cooperative.sector,
    cooperative.cell,
    cooperative.village
  );
  const shortLocation = joinLocationParts(cooperative.district, cooperative.sector);
  const subLocation = joinLocationParts(
    cooperative.sector,
    cooperative.cell,
    cooperative.village
  );

  return (
    <section className="py-10 sm:py-14">
      <div className="mx-auto max-w-[1120px] px-5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B85600] hover:text-[#101827] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>All cooperatives</span>
        </button>

        {/* Cooperative Profile Header */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5">
            <div className="relative h-64 sm:h-72 rounded-2xl overflow-hidden border border-[#E2E8F0] bg-[#101827]">
              {cooperative.photoUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={cooperative.photoUrl}
                  alt={cooperative.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col justify-between p-6 bg-gradient-to-br from-[#162338] to-[#0B1320] text-white">
                  <span className="text-xs font-semibold uppercase tracking-widest text-[#FE940D]">
                    {cooperative.code || "Cooperative Profile"}
                  </span>
                  <div>
                    <p className="ppr-display text-2xl">{cooperative.name}</p>
                    {shortLocation && (
                      <p className="text-xs text-slate-300 mt-1">{shortLocation}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            {fullLocation && (
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#B85600]">
                {fullLocation}
              </p>
            )}
            <h1 className="ppr-display mt-2 text-3xl sm:text-4xl text-[#101827] text-balance">
              {cooperative.name}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-[#556172] tabular-nums">
              {cooperative.memberCount} members · {cooperative.familiesSupported}{" "}
              families · {cooperative.pigsReceived} pigs received ·{" "}
              {cooperative.pigsReturned} returned
            </p>

            <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-[#101827] tabular-nums">
                  {returnProgress}% returned
                </span>
                <span className="text-xs text-[#556172]">Return progress</span>
              </div>
              <div className="mt-2.5 h-2.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#F68211] transition-all duration-300"
                  style={{ width: `${returnProgress}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 6 Interactive Tabs */}
        <div
          role="tablist"
          aria-label="Cooperative details"
          className="mt-9 flex gap-1 border-b border-[#E2E8F0] overflow-x-auto"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab)}
                className={`whitespace-nowrap px-4 py-3 text-sm transition-colors border-b-2 cursor-pointer ${
                  isActive
                    ? "border-[#F68211] text-[#101827] font-semibold"
                    : "border-transparent text-[#556172] hover:text-[#101827]"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="mt-6">
          {activeTab === "Overview" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <p className="ppr-display text-3xl text-[#101827] tabular-nums">
                    {cooperative.memberCount}
                  </p>
                  <p className="text-xs text-[#556172] mt-1">Members</p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <p className="ppr-display text-3xl text-[#101827] tabular-nums">
                    {cooperative.familiesSupported}
                  </p>
                  <p className="text-xs text-[#556172] mt-1">Families supported</p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <p className="ppr-display text-2xl text-[#101827]">
                    {cooperative.district || "—"}
                  </p>
                  <p className="text-xs text-[#556172] mt-1">District</p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <p className="ppr-display text-lg text-[#101827]">
                    {subLocation || "—"}
                  </p>
                  <p className="text-xs text-[#556172] mt-1">Sector · Cell · Village</p>
                </div>
              </div>

              {cooperative.meetingSchedule && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#B85600]">
                      Monthly Meeting 1
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-[#101827]">
                      {cooperative.meetingSchedule.meeting1 || "—"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#B85600]">
                      Monthly Meeting 2
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-[#101827]">
                      {cooperative.meetingSchedule.meeting2 || "—"}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "Beneficiaries" && (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F2F4F7] text-xs font-semibold uppercase tracking-wider text-[#556172]">
                    <tr>
                      <th className="px-5 py-3.5">Beneficiary</th>
                      <th className="px-5 py-3.5">Location</th>
                      <th className="px-5 py-3.5">Received</th>
                      <th className="px-5 py-3.5">Returned</th>
                      <th className="px-5 py-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {coopBeneficiaries.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-5 py-8 text-center text-[#556172]">
                          No beneficiary records are recorded for this cooperative yet.
                        </td>
                      </tr>
                    ) : (
                      coopBeneficiaries.map((ben) => {
                        const loc = joinLocationParts(ben.village, ben.cell, ben.district);
                        return (
                          <tr key={ben.id} className="hover:bg-[#FAFAF8] transition-colors">
                            <td className="px-5 py-3.5">
                              <button
                                type="button"
                                onClick={() => onSelectBeneficiary(ben.id)}
                                className="inline-flex items-center gap-3 text-left font-semibold text-[#101827] hover:text-[#B85600] cursor-pointer"
                              >
                                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#101827] text-xs font-bold text-[#FE940D]">
                                  {ben.fullName.slice(0, 2).toUpperCase()}
                                </span>
                                <span>
                                  <span className="block">{ben.fullName}</span>
                                  {(ben.executiveRole || ben.iherenaCode) && (
                                    <span className="block text-[11px] font-normal text-[#556172]">
                                      {joinLocationParts(
                                        ben.executiveRole,
                                        ben.iherenaCode ? `IHERENA ${ben.iherenaCode}` : null
                                      )}
                                    </span>
                                  )}
                                </span>
                              </button>
                            </td>
                            <td className="px-5 py-3.5 text-[#556172]">
                              {loc || "—"}
                            </td>
                            <td className="px-5 py-3.5 tabular-nums font-medium">
                              {ben.receivedCount}
                            </td>
                            <td className="px-5 py-3.5 tabular-nums font-medium">
                              {ben.returnedCount}
                            </td>
                            <td className="px-5 py-3.5">
                              <span
                                className={`text-xs font-semibold ${
                                  ben.statusLabel === "Completed"
                                    ? "text-[#B85600]"
                                    : "text-[#101827]"
                                }`}
                              >
                                {ben.statusLabel}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "Pig Distribution" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <p className="ppr-display text-3xl text-[#101827] tabular-nums">
                    {cooperative.pigsReceived}
                  </p>
                  <p className="text-xs text-[#556172] mt-1">Pigs distributed</p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <p className="ppr-display text-3xl text-[#101827] tabular-nums">
                    {Math.max(0, cooperative.pigsReceived - cooperative.pigsReturned)}
                  </p>
                  <p className="text-xs text-[#556172] mt-1">Active cycle balance</p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F2F4F7] text-xs font-semibold uppercase tracking-wider text-[#556172]">
                      <tr>
                        <th className="px-5 py-3.5">Date</th>
                        <th className="px-5 py-3.5">Recipient</th>
                        <th className="px-5 py-3.5">Tag</th>
                        <th className="px-5 py-3.5">Condition</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {cooperative.distributions.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-5 py-8 text-center text-[#556172]">
                            No distribution entries have been recorded for this cooperative yet.
                          </td>
                        </tr>
                      ) : (
                        cooperative.distributions.map((dist) => (
                          <tr key={dist.id} className="hover:bg-[#FAFAF8]">
                            <td className="px-5 py-3.5 text-[#556172] whitespace-nowrap">
                              {formatShortDate(dist.date)}
                            </td>
                            <td className="px-5 py-3.5 font-medium text-[#101827]">
                              <button
                                type="button"
                                onClick={() => onSelectBeneficiary(dist.beneficiaryId)}
                                className="hover:text-[#B85600] cursor-pointer"
                              >
                                {dist.beneficiaryName}
                              </button>
                            </td>
                            <td className="px-5 py-3.5 font-mono text-xs text-[#556172]">
                              {dist.pigTag}
                            </td>
                            <td className="px-5 py-3.5 text-[#556172]">
                              {dist.condition || "—"}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === "Pig Returns" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <p className="ppr-display text-3xl text-[#101827] tabular-nums">
                    {cooperative.pigsReturned}
                  </p>
                  <p className="text-xs text-[#556172] mt-1">Pigs returned</p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <p className="ppr-display text-3xl text-[#B85600] tabular-nums">
                    {returnProgress}%
                  </p>
                  <p className="text-xs text-[#556172] mt-1">Return progress</p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <p className="ppr-display text-3xl text-[#101827] tabular-nums">
                    {cooperative.returns.filter((r) => r.veterinaryVerified).length}
                  </p>
                  <p className="text-xs text-[#556172] mt-1">Vet-verified return logs</p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F2F4F7] text-xs font-semibold uppercase tracking-wider text-[#556172]">
                      <tr>
                        <th className="px-5 py-3.5">Date</th>
                        <th className="px-5 py-3.5">Beneficiary</th>
                        <th className="px-5 py-3.5">Quantity</th>
                        <th className="px-5 py-3.5">Verification</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {cooperative.returns.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-5 py-8 text-center text-[#556172]">
                            No return entries have been recorded for this cooperative yet.
                          </td>
                        </tr>
                      ) : (
                        cooperative.returns.map((ret) => (
                          <tr key={ret.id} className="hover:bg-[#FAFAF8]">
                            <td className="px-5 py-3.5 text-[#556172] whitespace-nowrap">
                              {formatShortDate(ret.date)}
                            </td>
                            <td className="px-5 py-3.5 font-medium text-[#101827]">
                              {ret.beneficiaryName}
                            </td>
                            <td className="px-5 py-3.5 tabular-nums font-semibold text-[#101827]">
                              {ret.quantity}
                            </td>
                            <td className="px-5 py-3.5">
                              {ret.veterinaryVerified ? (
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B85600]">
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  Vet verified
                                </span>
                              ) : (
                                <span className="text-xs text-[#556172]">Recorded</span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === "Leadership" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#B85600]">
                    Cooperative Leader
                  </p>
                  <p className="ppr-display text-xl text-[#101827] mt-1">
                    {cooperative.leaderName || "Not assigned"}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#B85600]">
                    Cell Coordinator
                  </p>
                  <p className="ppr-display text-xl text-[#101827] mt-1">
                    {cooperative.coordinatorName || "Not assigned"}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#B85600]">
                    Administrative Cell
                  </p>
                  <p className="ppr-display text-xl text-[#101827] mt-1">
                    {cooperative.cell || "—"}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#B85600]">
                    Contact Policy
                  </p>
                  <p className="text-sm text-[#556172] mt-1.5 flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-[#F68211] shrink-0" />
                    Shown only if authorised
                  </p>
                </div>
              </div>

              {cooperative.executiveCommittee && cooperative.executiveCommittee.length > 0 && (
                <div className="rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-[#F2F4F7] text-xs font-semibold uppercase tracking-wider text-[#556172]">
                        <tr>
                          <th className="px-5 py-3.5">Executive Position</th>
                          <th className="px-5 py-3.5">Full Name</th>
                          <th className="px-5 py-3.5">Notes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {cooperative.executiveCommittee.map((member) => (
                          <tr key={`${member.position}-${member.fullName}`} className="hover:bg-[#FAFAF8]">
                            <td className="px-5 py-3.5 font-semibold text-[#B85600]">
                              {member.position}
                            </td>
                            <td className="px-5 py-3.5 font-medium text-[#101827]">
                              {member.fullName}
                            </td>
                            <td className="px-5 py-3.5 text-[#556172]">
                              {member.remark || "Active committee member"}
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

          {activeTab === "Activity" && (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F2F4F7] text-xs font-semibold uppercase tracking-wider text-[#556172]">
                    <tr>
                      <th className="px-5 py-3.5">Date</th>
                      <th className="px-5 py-3.5">Activity</th>
                      <th className="px-5 py-3.5">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {cooperative.activities.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="px-5 py-8 text-center text-[#556172]">
                          No activity records logged yet.
                        </td>
                      </tr>
                    ) : (
                      cooperative.activities.map((act) => (
                        <tr key={act.id} className="hover:bg-[#FAFAF8]">
                          <td className="px-5 py-3.5 text-[#556172] whitespace-nowrap">
                            {formatShortDate(act.date)}
                          </td>
                          <td className="px-5 py-3.5 font-semibold text-[#101827]">
                            {act.title}
                          </td>
                          <td className="px-5 py-3.5 text-[#556172]">{act.detail}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

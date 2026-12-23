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
  const totalCount = Math.max(beneficiaries.length, memberUsers.length);
  const completedCount = beneficiaries.filter((b) => b.status === "COMPLETED").length;
  const raisingCount = beneficiaries.filter(
    (b) => b.status !== "COMPLETED" && b.distributionsCount > 0
  ).length;
  const registeredCount = Math.max(0, totalCount - completedCount - raisingCount);
  const totalReceived = beneficiaries.reduce((s, b) => s + b.distributionsCount, 0);
  const totalReturned = beneficiaries.reduce((s, b) => s + b.returnsCount, 0);

  const stages = [
    { label: "Completed Pass-On", count: completedCount, color: "#F68211" },
    { label: "Raising & Breeding", count: raisingCount, color: "#FFB347" },
    { label: "Registered & Ready", count: registeredCount, color: "#38BDF8" },
  ];

  return (
    <section
      id="beneficiaries"
      className="rounded-2xl border border-[#E2E8F0] bg-[#F1F5F9] p-6 sm:p-8 space-y-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B85400]">
          Cooperative Beneficiary Statistics
        </p>
        <h2 className="mt-1 text-xl font-bold text-[#101827] sm:text-2xl">
          Families Raising Pigs in {cooperativeName}
        </h2>
        <p className="mt-1 text-xs text-[#475569]">
          Aggregate numbers for {cellName} Cell—individual member names are kept private.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <div className="text-xs font-medium text-[#475569]">Total Beneficiaries</div>
          <div className="mt-1 text-2xl font-bold text-[#101827] tabular-nums">
            {totalCount.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <div className="text-xs font-medium text-[#475569]">Active Raising</div>
          <div className="mt-1 text-2xl font-bold text-[#B85400] tabular-nums">
            {(completedCount + raisingCount).toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <div className="text-xs font-medium text-[#475569]">Pigs Placed</div>
          <div className="mt-1 text-2xl font-bold text-[#101827] tabular-nums">
            {totalReceived.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <div className="text-xs font-medium text-[#475569]">Piglets Returned</div>
          <div className="mt-1 text-2xl font-bold text-[#B85400] tabular-nums">
            {totalReturned.toLocaleString()}
          </div>
        </div>
      </div>

      {totalCount > 0 && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[#475569]">
            Household Progress Breakdown
          </div>
          {stages.map((st) => {
            const pct = Math.round((st.count / Math.max(1, totalCount)) * 100);
            return (
              <div key={st.label} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-[#101827]">{st.label}</span>
                  <span className="text-[#475569] tabular-nums">
                    {st.count} families ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${pct}%`, backgroundColor: st.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

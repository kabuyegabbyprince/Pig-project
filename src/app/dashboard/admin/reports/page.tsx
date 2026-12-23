import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { formatRwf } from "@/lib/format-rwf";
import { normalizeRoleValue } from "@/lib/roles";
import { PigHealthStatus, PigStatus, Prisma, RevolvingStatus } from "@prisma/client";
import { 
  FileText, Download, Users, PiggyBank, ArrowRightCircle, RefreshCw, 
  Stethoscope, Wallet, HeartPulse, CheckCircle2, Clock, AlertTriangle
} from "lucide-react";
import { getWorkbookDashboardAnalytics } from "@/lib/workbook-queries";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const session = await getServerSession(authOptions);
  const role = normalizeRoleValue(session?.user?.role);
  if (!session || (role !== "SUPER_ADMIN" && role !== "FINANCE_OFFICER")) {
    redirect("/dashboard");
  }

  const params = await searchParams;
  const period = params.period || "month";

  const now = new Date();
  let startDate: Date | undefined;
  if (period === "today") {
    startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  } else if (period === "month") {
    startDate = new Date(now.getFullYear(), now.getMonth(), 1);
  } else if (period === "year") {
    startDate = new Date(now.getFullYear(), 0, 1);
  }

  const dateFilter = startDate ? { gte: startDate } : undefined;

  const [
    // Livestock
    pigsReceived,
    pigsDistributed,
    allPigs,
    vetRecords,
    vetExams,
    // Beneficiaries
    beneficiariesRegistered,
    totalBeneficiaries,
    uniqueSupportedFamilies,
    // Returns
    pigletsReturnedAggr,
    allTimePigletsReturnedAggr,
    allTimeLegacyPigletsReturned,
    totalDistributionsCount,
    cyclesCompleted,
    // Veterinary
    vetExamsCount,
    followUpsDue,
    // Finance
    incomeAggr,
    expenseAggr,
    ecomIncomeAggr,
    ecomRefundAggr,
    workbookAnalytics,
  ] = await Promise.all([
    prisma.pig.count({
      where: {
        dateReceived: dateFilter,
        deletedAt: null,
      },
    }),
    prisma.pigDistribution.count({
      where: { distributionDate: dateFilter },
    }),
    prisma.pig.findMany({
      where: { deletedAt: null },
      select: { id: true, status: true, healthStatus: true, currentBeneficiaryId: true },
    }),
    prisma.veterinaryRecord.findMany({ select: { pigId: true } }),
    prisma.veterinaryExamination.findMany({ select: { pigId: true } }).catch(() => []),
    prisma.beneficiary.count({
      where: {
        registrationDate: dateFilter,
        deletedAt: null,
      },
    }),
    prisma.beneficiary.count({ where: { deletedAt: null } }),
    prisma.pigDistribution.groupBy({ by: ["beneficiaryId"] }),
    prisma.pigReturn.aggregate({
      _sum: { quantity: true },
      where: { returnDate: dateFilter },
    }),
    prisma.pigReturn.aggregate({
      _sum: { quantity: true },
    }),
    prisma.piglet.count({
      where: { returnedFromId: { not: null } },
    }),
    prisma.pigDistribution.count(),
    prisma.revolvingCycle.count({
      where: { status: RevolvingStatus.COMPLETED },
    }),
    prisma.veterinaryRecord.count({
      where: { date: dateFilter },
    }),
    prisma.veterinaryRecord.count({
      where: { followUpDate: { gte: now } },
    }),
    prisma.financeTransaction.aggregate({
      _sum: { amount: true },
      where: {
        type: "INCOME",
        status: "APPROVED",
        transactionDate: dateFilter,
        deletedAt: null,
      },
    }),
    prisma.financeTransaction.aggregate({
      _sum: { amount: true },
      where: {
        type: "EXPENSE",
        status: "APPROVED",
        transactionDate: dateFilter,
        deletedAt: null,
      },
    }),
    prisma.financeTransaction.aggregate({
      _sum: { amount: true },
      where: {
        type: "INCOME",
        status: "APPROVED",
        reference: "E-Commerce Sales",
        transactionDate: dateFilter,
        deletedAt: null,
      },
    }),
    prisma.financeTransaction.aggregate({
      _sum: { amount: true },
      where: {
        type: "EXPENSE",
        status: "APPROVED",
        reference: "E-Commerce Refunds",
        transactionDate: dateFilter,
        deletedAt: null,
      },
    }),
    getWorkbookDashboardAnalytics(),
  ]);

  const inspectedPigIds = new Set<string>([
    ...vetRecords.map((r) => r.pigId).filter(Boolean),
    ...vetExams.map((e) => e.pigId).filter(Boolean),
  ]);

  let pigsAvailable = 0;
  let healthyPigs = 0;
  let pigsInTreatment = 0;

  for (const p of allPigs) {
    if (p.status === PigStatus.DECEASED || p.healthStatus === PigHealthStatus.DECEASED) {
      continue;
    }
    if (
      p.healthStatus === PigHealthStatus.SICK ||
      p.healthStatus === PigHealthStatus.UNDER_TREATMENT ||
      p.healthStatus === PigHealthStatus.CRITICAL
    ) {
      pigsInTreatment++;
      continue;
    }
    const isInspected = p.status !== PigStatus.REGISTERED || inspectedPigIds.has(p.id);
    if (
      isInspected &&
      (p.healthStatus === PigHealthStatus.HEALTHY || p.healthStatus === PigHealthStatus.RECOVERED)
    ) {
      healthyPigs++;
      if (
        !p.currentBeneficiaryId &&
        p.status !== PigStatus.DISTRIBUTED &&
        p.status !== PigStatus.REDISTRIBUTED &&
        p.status !== PigStatus.SOLD &&
        p.status !== PigStatus.INACTIVE
      ) {
        pigsAvailable++;
      }
    }
  }

  const totalPigletsReturned = pigletsReturnedAggr._sum.quantity ?? 0;
  const allTimePigletsReturned =
    (allTimePigletsReturnedAggr._sum.quantity ?? 0) + allTimeLegacyPigletsReturned;
  const totalRequiredObligation = totalDistributionsCount * 2;
  const totalOutstandingObligations = Math.max(0, totalRequiredObligation - allTimePigletsReturned);
  const familiesSupportedCount = uniqueSupportedFamilies.length;

  const totalIncome = incomeAggr._sum.amount ?? new Prisma.Decimal(0);
  const totalExpenses = expenseAggr._sum.amount ?? new Prisma.Decimal(0);
  const netBalance = totalIncome.minus(totalExpenses);

  const ecomGrossSales = ecomIncomeAggr._sum.amount ?? new Prisma.Decimal(0);
  const ecomRefunds = ecomRefundAggr._sum.amount ?? new Prisma.Decimal(0);
  const ecomNetRevenue = ecomGrossSales.minus(ecomRefunds);
  const fieldIncome = totalIncome.minus(ecomGrossSales);
  const fieldExpenses = totalExpenses.minus(ecomRefunds);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF8A00]">Executive Reporting</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#101827]">Project Summary Reports</h1>
          <p className="mt-1 text-sm text-slate-600">
            Official operational and financial summaries computed dynamically from primary database records.
          </p>
        </div>

        {/* Period Filter Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <form method="get" className="flex items-center gap-2">
            <select
              name="period"
              defaultValue={period}
              className="border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white text-[#101827] font-medium focus:outline-none focus:ring-1 focus:ring-[#FF8A00]"
            >
              <option value="today">Today</option>
              <option value="month">This Month</option>
              <option value="year">This Year</option>
              <option value="all">All Time</option>
            </select>
            <button
              type="submit"
              className="bg-[#101827] text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-[#1f2937] transition"
            >
              Update Report
            </button>
          </form>

          <a
            href="/api/finance/export"
            download
            className="inline-flex items-center gap-1.5 border border-slate-200 bg-white text-[#101827] px-4 py-2 rounded-xl text-sm font-semibold shadow-sm hover:bg-orange-50 transition"
          >
            <Download className="w-4 h-4 text-[#FF8A00]" /> Export Financials
          </a>
          <a
            href="/api/admin/reports/workbook-export?type=beneficiaries"
            download
            className="inline-flex items-center gap-1.5 border border-slate-200 bg-white text-[#101827] px-4 py-2 rounded-xl text-sm font-semibold shadow-sm hover:bg-orange-50 transition"
          >
            <Download className="w-4 h-4 text-[#2c5a43]" /> Export Beneficiaries CSV
          </a>
          <a
            href="/api/admin/reports/workbook-export?type=reconciliation"
            download
            className="inline-flex items-center gap-1.5 border border-amber-200 bg-amber-50/80 text-amber-900 px-4 py-2 rounded-xl text-sm font-semibold shadow-sm hover:bg-amber-100 transition"
          >
            <Download className="w-4 h-4 text-amber-700" /> Export Reconciliation CSV
          </a>
        </div>
      </div>

      {/* 5-Pillar Comprehensive Summary */}
      <div className="space-y-6">
        {/* Pillar 1: Livestock */}
        <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#FF8A00]">
              <PiggyBank className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#101827]">Livestock Dynamics</h2>
              <p className="text-xs text-slate-500">Registry influx, distribution execution, and currently available herd.</p>
            </div>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <span className="text-xs font-semibold uppercase text-slate-500">Pigs Received in Period</span>
              <p className="mt-2 text-2xl font-bold text-[#101827]">{pigsReceived}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <span className="text-xs font-semibold uppercase text-slate-500">Pigs Distributed to Families</span>
              <p className="mt-2 text-2xl font-bold text-[#FF8A00]">{pigsDistributed}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <span className="text-xs font-semibold uppercase text-slate-500">Available Healthy Herd</span>
              <p className="mt-2 text-2xl font-bold text-[#101827]">{pigsAvailable}</p>
            </div>
          </div>
        </div>

        {/* Pillar 2: Beneficiaries */}
        <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#FF8A00]">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#101827]">Beneficiary Outreach</h2>
              <p className="text-xs text-slate-500">Vulnerable households enrolled in the livestock fund programme.</p>
            </div>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <span className="text-xs font-semibold uppercase text-slate-500">New Registrations</span>
              <p className="mt-2 text-2xl font-bold text-[#101827]">{beneficiariesRegistered}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <span className="text-xs font-semibold uppercase text-slate-500">Total Families Enrolled</span>
              <p className="mt-2 text-2xl font-bold text-[#FF8A00]">{totalBeneficiaries}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <span className="text-xs font-semibold uppercase text-slate-500">Families Supported with Pigs</span>
              <p className="mt-2 text-2xl font-bold text-[#101827]">{familiesSupportedCount}</p>
            </div>
          </div>
        </div>

        {/* Pillar 3: Revolving Returns */}
        <div className="rounded-[24px] border border-[#dfe7df] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3 border-b border-[#dfe7df] pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e7f0fb] text-[#2d5b78]">
              <RefreshCw className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#1b2d24]">Revolving Fund & Two-Piglet Returns</h2>
              <p className="text-xs text-[#5d6e64]">Returned piglets re-entering the project to multiply community impact.</p>
            </div>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#dfe7df] bg-[#fcfdfc] p-4">
              <span className="text-xs font-semibold uppercase text-[#5d6d64]">
                {period === "all" ? "Piglets Returned" : "Piglets Returned (Period)"}
              </span>
              <p className="mt-2 text-2xl font-bold text-[#173d2e]">{totalPigletsReturned}</p>
            </div>
            <div className="rounded-xl border border-[#dfe7df] bg-[#fcfdfc] p-4">
              <span className="text-xs font-semibold uppercase text-[#5d6d64]">Outstanding Return Obligations</span>
              <p className="mt-2 text-2xl font-bold text-[#a44d67]">{totalOutstandingObligations}</p>
            </div>
            <div className="rounded-xl border border-[#dfe7df] bg-[#fcfdfc] p-4">
              <span className="text-xs font-semibold uppercase text-[#5d6d64]">Completed 2-Piglet Commitments</span>
              <p className="mt-2 text-2xl font-bold text-[#2d5b78]">{cyclesCompleted}</p>
            </div>
          </div>
        </div>

        {/* Pillar 4: Veterinary */}
        <div className="rounded-[24px] border border-[#dfe7df] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3 border-b border-[#dfe7df] pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f7e3ea] text-[#a44d67]">
              <Stethoscope className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#1b2d24]">Veterinary Care & Clinical Health</h2>
              <p className="text-xs text-[#5d6e64]">Medical assessments, treatment interventions, and follow-up schedules.</p>
            </div>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-[#dfe7df] bg-[#fcfdfc] p-4">
              <span className="text-xs font-semibold uppercase text-[#5d6d64]">Examinations Conducted</span>
              <p className="mt-2 text-2xl font-bold text-[#1b2d24]">{vetExamsCount}</p>
            </div>
            <div className="rounded-xl border border-[#dfe7df] bg-[#fcfdfc] p-4">
              <span className="text-xs font-semibold uppercase text-[#5d6d64]">Cleared Healthy Pigs</span>
              <p className="mt-2 text-2xl font-bold text-[#173d2e]">{healthyPigs}</p>
            </div>
            <div className="rounded-xl border border-[#dfe7df] bg-[#fcfdfc] p-4">
              <span className="text-xs font-semibold uppercase text-[#5d6d64]">Active Treatment Cases</span>
              <p className="mt-2 text-2xl font-bold text-[#a44d67]">{pigsInTreatment}</p>
            </div>
            <div className="rounded-xl border border-[#dfe7df] bg-[#fcfdfc] p-4">
              <span className="text-xs font-semibold uppercase text-[#5d6d64]">Scheduled Follow-ups</span>
              <p className="mt-2 text-2xl font-bold text-[#2d5b78]">{followUpsDue}</p>
            </div>
          </div>
        </div>

        {/* Pillar 5: Finance */}
        <div className="rounded-[24px] border border-[#dfe7df] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3 border-b border-[#dfe7df] pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e3efe7] text-[#173d2e]">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#1b2d24]">Financial Standing (RWF)</h2>
              <p className="text-xs text-[#5d6e64]">Approved monetary inflows, operational expenses, and posted fund balance.</p>
            </div>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#dfe7df] bg-[#fcfdfc] p-4">
              <span className="text-xs font-semibold uppercase text-[#5d6d64]">Total Approved Income</span>
              <p className="mt-2 text-2xl font-bold text-[#173d2e]">{formatRwf(totalIncome)}</p>
            </div>
            <div className="rounded-xl border border-[#dfe7df] bg-[#fcfdfc] p-4">
              <span className="text-xs font-semibold uppercase text-[#5d6d64]">Total Operational Expenses</span>
              <p className="mt-2 text-2xl font-bold text-[#a44d67]">{formatRwf(totalExpenses)}</p>
            </div>
            <div className="rounded-xl border border-[#dfe7df] bg-[#fcfdfc] p-4">
              <span className="text-xs font-semibold uppercase text-[#5d6d64]">Net Financial Balance</span>
              <p className="mt-2 text-2xl font-bold text-[#1b2d24]">{formatRwf(netBalance)}</p>
            </div>
          </div>

          {/* Store Revenue vs Field Expenses Breakdown */}
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 border-t border-[#dfe7df] pt-4">
            <div className="rounded-xl border border-[#dfe7df] bg-[#f6fbf7] p-3.5">
              <span className="text-[11px] font-semibold uppercase text-[#173d2e]">E-Commerce Net Revenue</span>
              <p className="mt-1 text-lg font-bold text-[#173d2e]">{formatRwf(ecomNetRevenue)}</p>
              <p className="text-[11px] text-[#5d6e64]">Gross {formatRwf(ecomGrossSales)} minus {formatRwf(ecomRefunds)} refunds</p>
            </div>
            <div className="rounded-xl border border-[#dfe7df] bg-[#fcfdfc] p-3.5">
              <span className="text-[11px] font-semibold uppercase text-[#5d6d64]">Field / Grant Income</span>
              <p className="mt-1 text-lg font-bold text-[#1b2d24]">{formatRwf(fieldIncome)}</p>
              <p className="text-[11px] text-[#5d6e64]">Donor, project &amp; field inflows</p>
            </div>
            <div className="rounded-xl border border-[#dfe7df] bg-[#fcfdfc] p-3.5">
              <span className="text-[11px] font-semibold uppercase text-[#a44d67]">Field Program Expenses</span>
              <p className="mt-1 text-lg font-bold text-[#a44d67]">{formatRwf(fieldExpenses)}</p>
              <p className="text-[11px] text-[#5d6e64]">Vet, feed, transport &amp; operations</p>
            </div>
            <div className="rounded-xl border border-[#dfe7df] bg-[#fcfdfc] p-3.5 flex flex-col justify-between">
              <span className="text-[11px] font-semibold uppercase text-[#5d6d64]">CSV Exports</span>
              <div className="mt-2 flex flex-wrap gap-2">
                <a
                  href="/api/finance/export?source=ecommerce"
                  download
                  className="text-xs font-semibold text-[#173d2e] underline"
                >
                  E-Commerce CSV
                </a>
                <a
                  href="/api/finance/export?source=field"
                  download
                  className="text-xs font-semibold text-[#2d5b78] underline"
                >
                  Field CSV
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Pillar 6: Project Area, Cooperative Membership & Manual Reconciliation Report */}
        <div
          id="reconciliation"
          className="rounded-[24px] border border-[#dfe7df] bg-white p-6 shadow-sm space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#dfe7df] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#1b2d24]">
                  Cohort Dataset, Project Areas &amp; Reconciliation Audit
                </h2>
                <p className="text-xs text-[#5d6e64]">
                  Database-computed totals vs source workbook formulas across {workbookAnalytics.projectAreas.length} areas and {workbookAnalytics.cooperatives.length} cooperatives.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-900">
              {workbookAnalytics.mismatches.length} Reconciliation Items Flagged
            </span>
          </div>

          {/* Project Areas DB vs Cached Comparison Table */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#5d6d64] mb-2">
              1. Project Areas Summary (Database Computed vs General Total Cached)
            </h3>
            <div className="overflow-x-auto rounded-xl border border-[#dfe7df]">
              <table className="min-w-full divide-y divide-[#dfe7df] text-xs text-left">
                <thead className="bg-[#f2f5f0] text-[#1b2d24] uppercase">
                  <tr>
                    <th className="px-4 py-2.5">Project Area</th>
                    <th className="px-4 py-2.5">Source File</th>
                    <th className="px-4 py-2.5 text-right">DB Total</th>
                    <th className="px-4 py-2.5 text-right">Cached</th>
                    <th className="px-4 py-2.5 text-right">Male</th>
                    <th className="px-4 py-2.5 text-right">Female</th>
                    <th className="px-4 py-2.5 text-right">Blank</th>
                    <th className="px-4 py-2.5 text-right">Valid IDs</th>
                    <th className="px-4 py-2.5 text-right">Missing IDs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#dfe7df] bg-white">
                  {workbookAnalytics.projectAreas.map((a) => (
                    <tr key={a.name}>
                      <td className="px-4 py-2.5 font-semibold text-[#1b2d24]">{a.name}</td>
                      <td className="px-4 py-2.5 text-[#5d6e64] font-mono text-[11px]">{a.sourceFile || "App-only"}</td>
                      <td className="px-4 py-2.5 text-right font-bold">{a.totalBeneficiaries}</td>
                      <td className="px-4 py-2.5 text-right text-[#5d6e64]">{a.cachedTotal ?? "—"}</td>
                      <td className="px-4 py-2.5 text-right">{a.male}</td>
                      <td className="px-4 py-2.5 text-right">{a.female}</td>
                      <td className="px-4 py-2.5 text-right text-amber-700">{a.genderNotStated}</td>
                      <td className="px-4 py-2.5 text-right text-emerald-700 font-semibold">{a.validNationalIds}</td>
                      <td className="px-4 py-2.5 text-right text-rose-700">{a.missingNationalIds}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Cooperatives Formula vs Raw vs DB Table */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#5d6d64] mb-2">
              2. Cooperatives Comparison (Formula Target vs Raw Column vs DB Links)
            </h3>
            <div className="overflow-x-auto rounded-xl border border-[#dfe7df]">
              <table className="min-w-full divide-y divide-[#dfe7df] text-xs text-left">
                <thead className="bg-[#f2f5f0] text-[#1b2d24] uppercase">
                  <tr>
                    <th className="px-4 py-2.5">Cooperative</th>
                    <th className="px-4 py-2.5">Project Area / Cell</th>
                    <th className="px-4 py-2.5 text-right">Cached / Formula</th>
                    <th className="px-4 py-2.5 text-right">Raw Col Match</th>
                    <th className="px-4 py-2.5 text-right">DB Direct Link</th>
                    <th className="px-4 py-2.5 text-right">Executives</th>
                    <th className="px-4 py-2.5 text-right">Meetings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#dfe7df] bg-white">
                  {workbookAnalytics.cooperatives.map((c) => (
                    <tr key={c.id}>
                      <td className="px-4 py-2.5 font-semibold text-[#1b2d24]">{c.name}</td>
                      <td className="px-4 py-2.5 text-[#5d6e64]">{c.cellName}</td>
                      <td className="px-4 py-2.5 text-right font-mono">{c.cachedMemberCount ?? "—"}</td>
                      <td className="px-4 py-2.5 text-right font-mono">{c.rawStatedCoopCount}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-emerald-700">{c.dbLinkedMemberCount}</td>
                      <td className="px-4 py-2.5 text-right">{c.executives.length}</td>
                      <td className="px-4 py-2.5 text-right">{c.meetings.length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Manual Review Flag List */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#5d6d64] mb-2">
              3. Preserved Source Inconsistencies &amp; Manual Review Log ({workbookAnalytics.mismatches.length})
            </h3>
            <div className="max-h-96 overflow-y-auto divide-y divide-[#dfe7df] rounded-xl border border-[#dfe7df] bg-[#fcfdfc]">
              {workbookAnalytics.mismatches.map((m, idx) => (
                <div key={`${m.category}-${idx}`} className="p-3.5 text-xs space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                        m.severity === "HIGH"
                          ? "bg-rose-100 text-rose-800"
                          : m.severity === "MEDIUM"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {m.severity}
                    </span>
                    <span className="font-mono text-[11px] text-[#5d6e64]">{m.category}</span>
                    <span className="font-semibold text-[#1b2d24]">{m.subject}</span>
                    {m.excelRows.length > 0 && (
                      <span className="font-mono text-[10px] text-[#5d6e64]">
                        Rows: {m.excelRows.slice(0, 10).join(", ")}
                        {m.excelRows.length > 10 ? ` (+${m.excelRows.length - 10} more)` : ""}
                      </span>
                    )}
                  </div>
                  <p className="text-[#5d6e64] leading-relaxed">{m.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export const dynamic = "force-dynamic";

import Link from "next/link";
import { redirect } from "next/navigation";
import {
  FinanceStatus,
  MortalityReviewStatus,
  PigHealthStatus,
  PigStatus,
  Prisma,
  RevolvingStatus,
  Role,
  TransferStatus,
} from "@prisma/client";
import {
  ArrowDownRight,
  ArrowRight,
  Bell,
  FileText,
  Globe,
  HeartPulse,
  History,
  MapPin,
  Package,
  PiggyBank,
  Plus,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Stethoscope,
  Users,
  Wallet,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatRwf } from "@/lib/format-rwf";
import { format } from "date-fns";
import { getActiveUser } from "@/lib/active-user";
import { getEcommerceOverview } from "@/app/actions/ecommerce";
import { formatActivity, formatModule, formatRole } from "@/lib/audit-format";
import { normalizeRoleValue } from "@/lib/roles";
import { UserRoleActions } from "@/components/admin/UserRoleActions";
import { formatUserContact } from "@/lib/phone-utils";
import { getWorkbookDashboardAnalytics } from "@/lib/workbook-queries";

export default async function AdminDashboardOverview() {
  const actor = await getActiveUser([Role.SUPER_ADMIN]);
  if (!actor) {
    redirect("/dashboard");
  }

  const isSuperAdmin = normalizeRoleValue(actor.role) === Role.SUPER_ADMIN;

  const [
    distributionCount,
    distributedPigsStatus,
    returnedQuantityAggr,
    returnedPigletsCount,
    returnedStatusPigs,
    pigsInStock,
    incomeAggr,
    expenseAggr,
    pigsWithHealthProblems,
    totalBeneficiaries,
    activeUsersCount,
    pendingTransfersCount,
    pendingMortalitiesCount,
    pendingFinanceCount,
    overdueCyclesCount,
    unreadNotificationsCount,
    usersList,
    recentLogs,
    ecommerceOverview,
    workbookAnalytics,
  ] = await Promise.all([
    prisma.pigDistribution.count(),
    prisma.pig.count({
      where: {
        status: { in: [PigStatus.DISTRIBUTED, PigStatus.REDISTRIBUTED] },
        deletedAt: null,
      },
    }),
    prisma.pigReturn.aggregate({ _sum: { quantity: true } }),
    prisma.piglet.count({ where: { returnedFromId: { not: null } } }),
    prisma.pig.count({ where: { status: PigStatus.RETURNED, deletedAt: null } }),
    prisma.pig.count({
      where: {
        deletedAt: null,
        currentBeneficiaryId: null,
        status: {
          notIn: [
            PigStatus.DISTRIBUTED,
            PigStatus.REDISTRIBUTED,
            PigStatus.DECEASED,
            PigStatus.SOLD,
            PigStatus.INACTIVE,
          ],
        },
      },
    }),
    prisma.financeTransaction.aggregate({
      _sum: { amount: true },
      where: { type: "INCOME", status: "APPROVED", deletedAt: null },
    }),
    prisma.financeTransaction.aggregate({
      _sum: { amount: true },
      where: { type: "EXPENSE", status: "APPROVED", deletedAt: null },
    }),
    prisma.pig.count({
      where: {
        status: { notIn: [PigStatus.DECEASED, PigStatus.SOLD, PigStatus.INACTIVE] },
        healthStatus: {
          in: [PigHealthStatus.SICK, PigHealthStatus.CRITICAL, PigHealthStatus.UNDER_TREATMENT],
        },
        deletedAt: null,
      },
    }),
    prisma.beneficiary.count({ where: { deletedAt: null } }),
    prisma.user.count({ where: { deletedAt: null, isActive: true } }),
    prisma.pigTransfer.count({ where: { status: TransferStatus.PENDING } }),
    prisma.mortalityRecord.count({ where: { adminReviewStatus: MortalityReviewStatus.PENDING } }),
    prisma.financeTransaction.count({
      where: { status: FinanceStatus.SUBMITTED, deletedAt: null },
    }),
    prisma.revolvingCycle.count({ where: { status: RevolvingStatus.OVERDUE } }),
    prisma.notification.count({ where: { userId: actor.id, isRead: false } }),
    isSuperAdmin
      ? prisma.user.findMany({
          where: { deletedAt: null },
          orderBy: { createdAt: "desc" },
          take: 12,
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
            isActive: true,
            createdAt: true,
          },
        })
      : Promise.resolve([]),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: {
        user: { select: { name: true, email: true } },
      },
    }),
    getEcommerceOverview(),
    getWorkbookDashboardAnalytics(),
  ]);

  const pigsDistributed = Math.max(distributionCount, distributedPigsStatus);
  const pigsReturned = Math.max(
    (returnedQuantityAggr._sum.quantity ?? 0) + returnedPigletsCount,
    returnedStatusPigs
  );

  const totalIncome = incomeAggr._sum.amount ?? new Prisma.Decimal(0);
  const totalExpenses = expenseAggr._sum.amount ?? new Prisma.Decimal(0);
  const totalMoneyBalance = formatRwf(totalIncome.minus(totalExpenses));

  const summaryCards = [
    {
      title: "Pigs Distributed",
      value: pigsDistributed,
      icon: ArrowDownRight,
      tone: "bg-orange-50 text-[#FF8A00]",
    },
    {
      title: "Pigs Returned",
      value: pigsReturned,
      icon: RefreshCw,
      tone: "bg-slate-100 text-[#101827]",
    },
    {
      title: "Pigs in Stock",
      value: pigsInStock,
      icon: Package,
      tone: "bg-amber-50 text-amber-700",
    },
    {
      title: "Health Alerts",
      value: pigsWithHealthProblems,
      icon: HeartPulse,
      tone: "bg-rose-50 text-rose-700",
    },
    {
      title: "Fund Balance (RWF)",
      value: totalMoneyBalance,
      icon: Wallet,
      tone: "bg-orange-50 text-[#FF8A00]",
    },
    {
      title: "Enrolled Families",
      value: totalBeneficiaries,
      icon: Users,
      tone: "bg-slate-100 text-[#101827]",
    },
    {
      title: "Active Staff Accounts",
      value: activeUsersCount,
      icon: ShieldCheck,
      tone: "bg-indigo-50 text-indigo-700",
    },
    {
      title: "Gebyian Network Orders",
      value: ecommerceOverview.tableMissing
        ? "Not yet active"
        : `${ecommerceOverview.orders.length} (${formatRwf(ecommerceOverview.totalRevenue)})`,
      icon: ShoppingBag,
      tone: "bg-orange-50 text-[#FF8A00]",
    },
  ];

  const controlModules = [
    ...(isSuperAdmin
      ? [
          {
            title: "Users & Role Governance",
            description: "Assign staff across all system roles, suspend/activate accounts, or add staff.",
            href: "/dashboard/admin/users",
            icon: ShieldCheck,
          },
          {
            title: "Website Hero & Content",
            description: "Edit public homepage hero copy, CTA links, and media.",
            href: "/dashboard/admin/website",
            icon: Globe,
          },
          {
            title: "System Settings",
            description: "Configure platform keys, revolving targets, and defaults.",
            href: "/dashboard/admin/settings",
            icon: Settings,
          },
        ]
      : []),
    {
      title: "Gebyian Network (E-Commerce)",
      description: "Manage Animals & Animal Food stock, prices, discounts, orders, and ledger sync.",
      href: "/dashboard/admin/ecommerce",
      icon: ShoppingBag,
    },
    {
      title: "Pig Register & Stock",
      description: "Register new pigs, track ear tags, weights, and herd status.",
      href: "/dashboard/admin/pigs",
      icon: PiggyBank,
    },
    {
      title: "Distributions & Revolving",
      description: "Track pig handovers, 2-piglet obligations, and returns.",
      href: "/dashboard/admin/distributions",
      icon: ArrowDownRight,
    },
    {
      title: "Veterinary Oversight",
      description: "Monitor exams, vaccinations, treatments, and mortality reviews.",
      href: "/dashboard/admin/veterinary",
      icon: Stethoscope,
    },
    {
      title: "Finance & Ledger",
      description: "Review income, expenses, RWF balance, and CSV exports.",
      href: "/dashboard/admin/finance",
      icon: Wallet,
    },
    {
      title: "Locations Hierarchy",
      description: "Manage Rwanda districts, sectors, cells, and villages.",
      href: "/dashboard/admin/locations",
      icon: MapPin,
    },
    {
      title: "Executive Reports",
      description: "5-pillar live reports across livestock, returns, vet, and finance.",
      href: "/dashboard/admin/reports",
      icon: FileText,
    },
    {
      title: "Immutable Audit Trail",
      description: "Inspect every login, role update, financial post, and field edit.",
      href: "/dashboard/history",
      icon: History,
    },
  ];

  const pendingMarketReportsCount = ecommerceOverview.stockReports.filter(
    (r) => r.status === "PENDING"
  ).length;

  const pendingItems = [
    { label: "Market Stock Reports", count: pendingMarketReportsCount, href: "/dashboard/admin/ecommerce/stock-reports" },
    { label: "Pending Transfers", count: pendingTransfersCount, href: "/dashboard/admin/transfers" },
    { label: "Mortality Reviews", count: pendingMortalitiesCount, href: "/dashboard/admin/veterinary" },
    { label: "Submitted Finance Tx", count: pendingFinanceCount, href: "/dashboard/admin/finance" },
    { label: "Overdue Revolving", count: overdueCyclesCount, href: "/dashboard/admin/revolving" },
    { label: "Unread Alerts", count: unreadNotificationsCount, href: "/dashboard/admin/notifications" },
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#FF8A00]">
            {isSuperAdmin ? "Super Admin Master Control Center" : "Project Operations Control"}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#101827]">
            Unified Operations &amp; E-Commerce Command
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Signed in as <span className="font-semibold text-slate-700">{actor.name}</span> ({formatRole(actor.role)}) &bull;{" "}
            Live operations and marketplace overview.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isSuperAdmin && (
            <Link
              href="/dashboard/admin/users/new"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#101827] px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#1f2937] transition"
            >
              <Plus className="h-3.5 w-3.5 text-[#FF8A00]" />
              <span>Add Staff User</span>
            </Link>
          )}
          <Link
            href="/dashboard/admin/ecommerce"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#101827] shadow-xs hover:bg-orange-50 transition"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#FF8A00]" />
            <span>Manage Gebyian Network</span>
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map(({ title, value, icon: Icon, tone }) => (
          <div
            key={title}
            className="rounded-xl border border-slate-200/80 bg-white p-4.5 shadow-xs hover:border-slate-300 transition-colors"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">{title}</p>
                <p className="mt-1.5 truncate text-xl font-bold tracking-tight text-slate-900">{value}</p>
              </div>
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tone}`}>
                <Icon className="h-4.5 w-4.5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Attention & Approval Queue Strip */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2 mb-3">
          <Bell className="h-4 w-4 text-amber-600" />
          <h2 className="text-sm font-bold text-slate-900">Control Queue &amp; Pending Approvals</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pendingItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-slate-50/70 px-3.5 py-2.5 hover:border-[#FF8A00]/50 hover:bg-orange-50/40 transition"
            >
              <span className="text-xs font-medium text-slate-700">{item.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                  item.count > 0 ? "bg-amber-100 text-amber-800" : "bg-slate-200/70 text-slate-600"
                }`}
              >
                {item.count}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Program Coverage Overview: Project Areas & Cooperatives */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-[#101827]">
              Program Overview: Project Areas &amp; Cooperatives
            </h2>
            <p className="text-xs text-slate-500">
              {workbookAnalytics.totalDbBeneficiaries} enrolled families across {workbookAnalytics.projectAreas.length} project areas and {workbookAnalytics.cooperatives.length} active cooperatives.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
            <Link href="/dashboard/admin/beneficiaries" className="text-[#B85400] hover:underline">
              Beneficiary Directory →
            </Link>
            <Link href="/dashboard/admin/locations" className="text-slate-700 hover:underline">
              Cooperatives &amp; Areas →
            </Link>
          </div>
        </div>

        {/* High-Level Program Snapshot */}
        {(() => {
          const coopMemberCounts = workbookAnalytics.cooperatives.map(
            (c) => c.dbLinkedMemberCount || c.cachedMemberCount || c.rawStatedCoopCount || 0
          );
          const totalInCoops = coopMemberCounts.reduce((s, n) => s + n, 0);
          const avgCoopSize =
            workbookAnalytics.cooperatives.length > 0
              ? Math.round((totalInCoops / workbookAnalytics.cooperatives.length) * 10) / 10
              : 0;
          const recordedGenderTotal = workbookAnalytics.femaleCount + workbookAnalytics.maleCount;
          const femalePct =
            recordedGenderTotal > 0
              ? Math.round((workbookAnalytics.femaleCount / recordedGenderTotal) * 100)
              : 0;
          return (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Enrolled Families
                </div>
                <div className="mt-1.5 text-xl font-bold text-slate-900">
                  {workbookAnalytics.totalDbBeneficiaries}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Across {workbookAnalytics.projectAreas.length} project areas
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Active Cooperatives
                </div>
                <div className="mt-1.5 text-xl font-bold text-slate-900">
                  {workbookAnalytics.cooperatives.length}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {totalInCoops} linked members total
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Gender Distribution
                </div>
                <div className="mt-1.5 text-sm font-bold text-slate-900">
                  {workbookAnalytics.femaleCount} Women &middot; {workbookAnalytics.maleCount} Men
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {recordedGenderTotal > 0 ? `${femalePct}% women of recorded members` : "No gender records yet"}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Average Cooperative Size
                </div>
                <div className="mt-1.5 text-xl font-bold text-slate-900">
                  {avgCoopSize} <span className="text-xs font-medium text-slate-500">/ 15 target</span>
                </div>
                <div className="text-[11px] text-emerald-700 mt-0.5">
                  {pigsDistributed} pigs distributed &middot; {pigsReturned} returned
                </div>
              </div>
            </div>
          );
        })()}

        {/* Meaningful Breakdown Cards: Area Coverage & Cooperative Summary */}
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Coverage by Project Area
              </div>
              <span className="text-[11px] font-medium text-slate-400">
                Share of families
              </span>
            </div>
            <div className="space-y-3">
              {workbookAnalytics.projectAreas.map((area) => {
                const pct = Math.min(
                  100,
                  Math.round(
                    (area.totalBeneficiaries / Math.max(1, workbookAnalytics.totalDbBeneficiaries)) * 100
                  )
                );
                const coopLabel =
                  area.cooperatives.length > 0
                    ? `${area.cooperatives.length} ${area.cooperatives.length === 1 ? "coop" : "coops"}`
                    : "Direct households";
                const genderParts = [
                  area.female > 0 ? `${area.female} women` : null,
                  area.male > 0 ? `${area.male} men` : null,
                ].filter(Boolean);
                return (
                  <div key={area.name} className="space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-semibold text-slate-900">{area.name}</span>
                        <span className="ml-2 font-normal text-slate-500">
                          {coopLabel}
                          {genderParts.length > 0 ? ` · ${genderParts.join(", ")}` : ""}
                        </span>
                      </div>
                      <span className="shrink-0 font-semibold text-slate-900 tabular-nums">
                        {area.totalBeneficiaries} families <span className="text-slate-400 font-normal">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#F68211] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Cooperatives Summary
              </div>
              <span className="text-[11px] font-medium text-slate-400">
                Members &amp; capacity
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-1.5 pr-2 font-semibold">Cooperative</th>
                    <th className="py-1.5 px-2 font-semibold">Area</th>
                    <th className="py-1.5 px-2 text-right font-semibold">Members</th>
                    <th className="py-1.5 pl-2 text-right font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {workbookAnalytics.cooperatives.map((c) => {
                    const memberCount =
                      c.dbLinkedMemberCount || c.cachedMemberCount || c.rawStatedCoopCount || 0;
                    const fillPct = Math.min(100, Math.round((memberCount / 15) * 100));
                    const statusLabel =
                      memberCount >= 15 ? "Full" : memberCount >= 10 ? "Active" : "Growing";
                    const statusTone =
                      memberCount >= 15
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : memberCount >= 10
                          ? "bg-orange-50 text-[#B85400] border-orange-200"
                          : "bg-slate-100 text-slate-600 border-slate-200";
                    return (
                      <tr key={c.id} className="hover:bg-slate-50/70">
                        <td className="py-2 pr-2 font-semibold text-slate-900">{c.name}</td>
                        <td className="py-2 px-2 text-slate-600">{c.cellName}</td>
                        <td className="py-2 px-2 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <span className="font-semibold text-slate-900 tabular-nums">
                              {memberCount}
                            </span>
                            <div className="hidden sm:block h-1.5 w-14 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#F68211]"
                                style={{ width: `${fillPct}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-2 pl-2 text-right">
                          <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusTone}`}>
                            {statusLabel}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Master Module Control Directory */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#101827]">Manage All System Modules</h2>
            <p className="text-xs text-slate-500">Direct administrative access across operations, public website, and E-Commerce.</p>
          </div>
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {controlModules.map(({ title, description, href, icon: Icon }) => (
            <Link
              key={title}
              href={href}
              className="group flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs hover:border-[#FF8A00] hover:shadow-sm transition-all"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-[#FF8A00]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:translate-x-0.5 group-hover:text-[#FF8A00] transition-all" />
                </div>
                <h3 className="mt-3 text-sm font-bold text-[#101827]">{title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Embedded Super Admin User & Role Management */}
      {isSuperAdmin && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-[#101827]">User Accounts &amp; Role Assignment</h2>
              <p className="text-xs text-slate-500">
                Promote or reassign staff across all roles or suspend access instantly.
              </p>
            </div>
            <Link
              href="/dashboard/admin/users"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF8A00] hover:underline"
            >
              <span>Open Full User Directory</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-3 py-2.5">Staff Member</th>
                  <th className="px-3 py-2.5">Email / Telephone</th>
                  <th className="px-3 py-2.5">Role &amp; Access</th>
                  <th className="px-3 py-2.5 text-right">Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {usersList.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2.5 font-semibold text-slate-900">{u.name}</td>
                    <td className="px-3 py-2.5 text-slate-600">{formatUserContact(u.email, u.phone)}</td>
                    <td className="px-3 py-2.5">
                      <UserRoleActions
                        userId={u.id}
                        currentRole={u.role}
                        isActive={u.isActive}
                        isCurrentUser={u.id === actor.id}
                      />
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <Link
                        href={`/dashboard/history?userId=${u.id}`}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <History className="h-3 w-3" />
                        <span>Logs</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Recent System Audit Activity */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Recent Activity</h2>
            <p className="text-xs text-slate-500">Latest actions recorded across staff accounts and daily operations.</p>
          </div>
          <Link
            href="/dashboard/history"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF8A00] hover:underline"
          >
            <span>View All History</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentLogs.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500">No audit activity recorded yet.</p>
        ) : (
          <div className="mt-3 divide-y divide-slate-100">
            {recentLogs.map((log) => (
              <div key={log.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 py-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-orange-50 px-2 py-0.5 font-semibold text-[#FF8A00]">
                    {formatModule(log.entity)}
                  </span>
                  <span className="font-semibold text-slate-900">
                    {formatActivity(log.action, log.entity)}
                  </span>
                  <span className="text-slate-500">
                    by {log.user?.name || "System"} ({formatRole(log.role)})
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 font-mono">
                  {format(new Date(log.createdAt), "MMM d, yyyy HH:mm:ss")}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

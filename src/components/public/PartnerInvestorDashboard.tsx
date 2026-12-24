"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Heart,
  LogOut,
  Mail,
  MessageCircle,
  Phone,
  Save,
  ShieldCheck,
  Sprout,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { performSignOut } from "@/lib/client-auth";
import type { PartnerIntent, PartnerPortalOverview, PartnerProfile } from "@/lib/partner-portal";
import PublicInquiryForm from "@/components/public/public-inquiry-form";

interface Props {
  userName: string;
  userEmail: string;
  isSuperAdminPreview: boolean;
  initialProfile: PartnerProfile;
  overview: PartnerPortalOverview;
}

const STARTER_PIG_COST_RWF = 150_000;
const RETURN_PIGLETS_PER_SOW = 2;
const MARKET_VALUE_PER_GROWN_PIG_RWF = 180_000;
const EST_ANNUAL_INVESTOR_YIELD_RATE = 0.22; // Illustrative revolving-value benchmark rate

function formatCompactRwf(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B RWF`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M RWF`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}K RWF`;
  return `${Math.round(value).toLocaleString()} RWF`;
}

export default function PartnerInvestorDashboard({
  userName,
  userEmail,
  isSuperAdminPreview,
  initialProfile,
  overview,
}: Props) {
  const [intent, setIntent] = useState<PartnerIntent>(initialProfile.participationIntent);
  const [organizationName, setOrganizationName] = useState(
    initialProfile.organizationName ?? ""
  );
  const [amount, setAmount] = useState<number>(initialProfile.commitmentAmountRwf || 1_500_000);
  const [horizonYears, setHorizonYears] = useState<number>(
    initialProfile.investmentHorizonYears || 3
  );
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const projection = useMemo(() => {
    const safeAmount = Math.max(0, amount);
    const starterPigs = Math.floor(safeAmount / STARTER_PIG_COST_RWF);
    const firstCycleReturns = starterPigs * RETURN_PIGLETS_PER_SOW;
    const totalHouseholdsCycle1 = starterPigs + firstCycleReturns;

    // Year-by-year compounding projection of revolving herd value & investor return benchmark
    const yearly = Array.from({ length: horizonYears }, (_, idx) => {
      const year = idx + 1;
      // Each passing year compounds pass-on reach (~1.45x effective herd retention after mortality/sales)
      const activeHerd = Math.round(starterPigs * Math.pow(1.65, year - 1));
      const cumulativeHouseholds =
        starterPigs + Math.round(firstCycleReturns * (year === 1 ? 0.8 : Math.pow(1.55, year - 1)));
      const herdAssetValueRwf = activeHerd * MARKET_VALUE_PER_GROWN_PIG_RWF;
      const projectedInvestorValueRwf = Math.round(
        safeAmount * Math.pow(1 + EST_ANNUAL_INVESTOR_YIELD_RATE, year)
      );
      const projectedGainRwf = Math.max(0, projectedInvestorValueRwf - safeAmount);
      return {
        year,
        activeHerd,
        cumulativeHouseholds,
        herdAssetValueRwf,
        projectedInvestorValueRwf,
        projectedGainRwf,
      };
    });

    const finalYear = yearly[yearly.length - 1] ?? {
      year: 1,
      activeHerd: starterPigs,
      cumulativeHouseholds: totalHouseholdsCycle1,
      herdAssetValueRwf: starterPigs * MARKET_VALUE_PER_GROWN_PIG_RWF,
      projectedInvestorValueRwf: safeAmount,
      projectedGainRwf: 0,
    };

    const totalRoiPct =
      safeAmount > 0
        ? Math.round((finalYear.projectedGainRwf / safeAmount) * 100)
        : 0;
    const sroiMultiple =
      safeAmount > 0
        ? (finalYear.herdAssetValueRwf / safeAmount).toFixed(1)
        : "0.0";
    const vetCheckups = starterPigs * 3 * horizonYears;
    const manureTons = (starterPigs * 1.5 * horizonYears).toFixed(1);

    const maxChartVal = Math.max(
      safeAmount,
      ...yearly.map((y) => Math.max(y.projectedInvestorValueRwf, y.herdAssetValueRwf)),
      1
    );

    return {
      starterPigs,
      firstCycleReturns,
      totalHouseholdsCycle1,
      yearly,
      finalYear,
      totalRoiPct,
      sroiMultiple,
      vetCheckups,
      manureTons,
      maxChartVal,
    };
  }, [amount, horizonYears]);

  const handleSaveProfile = async () => {
    setSaving(true);
    setSaveMessage(null);
    setSaveError(null);
    try {
      const res = await fetch("/api/partner/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          participationIntent: intent,
          organizationName: organizationName.trim() || null,
          commitmentAmountRwf: amount,
          investmentHorizonYears: horizonYears,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save profile.");
      }
      setSaveMessage("Saved to your partner profile.");
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Could not save changes.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8 isoko-page-enter">
      {/* Top Partner Welcome Banner */}
      <div className="rounded-2xl border border-[#253752] bg-[#101A2B] p-6 sm:p-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between shadow-xl">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F68211]/15 border border-[#F68211]/35 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FFB347]">
              {intent === "INVEST" ? (
                <>
                  <TrendingUp className="h-3.5 w-3.5 text-[#F68211]" />
                  <span>Investor &amp; Official Partner</span>
                </>
              ) : (
                <>
                  <Heart className="h-3.5 w-3.5 text-[#F68211]" />
                  <span>Donor &amp; Impact Supporter</span>
                </>
              )}
            </span>
            {isSuperAdminPreview && (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 border border-indigo-400/35 px-2.5 py-1 text-[11px] font-semibold text-indigo-300">
                Admin Preview
              </span>
            )}
          </div>
          <h1 className="font-isoko-display text-2xl sm:text-4xl font-bold text-[#F5F7FB]">
            Welcome, <span className="isoko-text-gradient">{userName}</span>
          </h1>
          <p className="text-sm text-[#9BAAC0] max-w-2xl">
            {organizationName ? `${organizationName} · ` : ""}
            {userEmail} — Monitor your projected financial returns, social impact multiplier, and live program performance across Rwanda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isSuperAdminPreview && (
            <Link
              href="/dashboard/admin"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#253752] bg-[#162338] px-4 py-2 text-xs font-semibold text-[#F5F7FB] hover:border-[#F68211] transition-colors"
            >
              <span>Admin Dashboard</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}
          <Link
            href="/partner#simulator"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#253752] bg-[#0B121E] px-4 py-2 text-xs font-semibold text-[#F5F7FB] hover:border-[#F68211] transition-colors"
          >
            <span>Public Simulator</span>
          </Link>
          <button
            type="button"
            onClick={() => performSignOut("/signup?mode=signin")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#253752] bg-[#162338] px-4 py-2 text-xs font-semibold text-[#F5F7FB] hover:border-rose-400/60 hover:text-rose-300 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Live Program Portfolio KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#253752] bg-[#101A2B] p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#9BAAC0]">
            <span>Households Reached</span>
            <Users className="h-4 w-4 text-[#F68211]" />
          </div>
          <div className="font-isoko-display mt-2 text-3xl font-bold tabular-nums text-[#F5F7FB]">
            {overview.totalBeneficiaries.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-[#9BAAC0]">
            Across {overview.activeCooperatives} cooperatives
          </div>
        </div>

        <div className="rounded-2xl border border-[#253752] bg-[#101A2B] p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#9BAAC0]">
            <span>Starter Pigs Placed</span>
            <Sprout className="h-4 w-4 text-[#FFB347]" />
          </div>
          <div className="font-isoko-display mt-2 text-3xl font-bold tabular-nums text-[#F5F7FB]">
            {overview.totalPigsDistributed.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-[#9BAAC0]">
            {overview.healthyRatePct}% herd healthy / recovered
          </div>
        </div>

        <div className="rounded-2xl border border-[#253752] bg-[#101A2B] p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#9BAAC0]">
            <span>Piglets Returned</span>
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="font-isoko-display mt-2 text-3xl font-bold tabular-nums text-[#F68211]">
            {overview.returnedPiglets.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-[#9BAAC0]">
            {overview.passOnRatePct}% of Cycle 1 pass-on target
          </div>
        </div>

        <div className="rounded-2xl border border-[#253752] bg-[#101A2B] p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#9BAAC0]">
            <span>Verified Fund Revenue</span>
            <Wallet className="h-4 w-4 text-sky-400" />
          </div>
          <div className="font-isoko-display mt-2 text-2xl sm:text-3xl font-bold tabular-nums text-[#F5F7FB]">
            {formatCompactRwf(overview.verifiedIncomeRwf + overview.feedSalesVerifiedRwf)}
          </div>
          <div className="mt-1 text-xs text-[#9BAAC0]">
            Income &amp; verified feed sales
          </div>
        </div>
      </section>

      {/* Personal Investment / Impact & ROI Planner */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Left: Controls & Saved Profile */}
        <div className="lg:col-span-5 rounded-2xl border border-[#253752] bg-[#101A2B] p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#253752] pb-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#F68211]">
                Your Portfolio Settings
              </p>
              <h2 className="font-isoko-display mt-0.5 text-xl font-bold text-[#F5F7FB]">
                {intent === "INVEST" ? "Investment & ROI Planner" : "Contribution Impact Planner"}
              </h2>
            </div>
            <Building2 className="h-5 w-5 text-[#FFB347]" />
          </div>

          <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#253752] bg-[#0B121E] p-1">
            <button
              type="button"
              onClick={() => setIntent("INVEST")}
              className={`rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                intent === "INVEST"
                  ? "bg-[#1F7A4D] text-white"
                  : "text-[#9BAAC0] hover:text-[#F5F7FB]"
              }`}
            >
              Investor View (ROI)
            </button>
            <button
              type="button"
              onClick={() => setIntent("DONATE")}
              className={`rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                intent === "DONATE"
                  ? "bg-[#1F7A4D] text-white"
                  : "text-[#9BAAC0] hover:text-[#F5F7FB]"
              }`}
            >
              Donor View (Impact)
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#9BAAC0] mb-1">
              Organization / Fund Name
            </label>
            <input
              type="text"
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              placeholder="Optional organization name"
              className="w-full rounded-lg border border-[#253752] bg-[#0B121E] px-3.5 py-2 text-sm text-[#F5F7FB] focus:border-[#1F7A4D] focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
              <span className="uppercase tracking-wider text-[#9BAAC0]">
                {intent === "INVEST" ? "Capital Allocation (RWF)" : "Contribution Amount (RWF)"}
              </span>
              <span className="text-sm font-bold text-[#166534] dark:text-[#86EFAC] tabular-nums">
                {amount.toLocaleString()} RWF
              </span>
            </div>
            <input
              type="range"
              min={150000}
              max={25000000}
              step={150000}
              value={Math.min(25000000, Math.max(150000, amount))}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full accent-[#1F7A4D] cursor-pointer"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {[600_000, 1_500_000, 5_000_000, 10_000_000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(preset)}
                  className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    amount === preset
                      ? "border-[#1F7A4D] bg-[#1F7A4D]/15 text-[#166534] dark:text-[#86EFAC]"
                      : "border-[#253752] bg-[#0B121E] text-[#9BAAC0] hover:border-[#1F7A4D]/60"
                  }`}
                >
                  {formatCompactRwf(preset)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
              <span className="uppercase tracking-wider text-[#9BAAC0]">
                Projection Horizon
              </span>
              <span className="text-sm font-bold text-[#F5F7FB] tabular-nums">
                {horizonYears} {horizonYears === 1 ? "Year" : "Years"}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[1, 2, 3, 4, 5].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setHorizonYears(yr)}
                  className={`rounded-lg border py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    horizonYears === yr
                      ? "border-[#1F7A4D] bg-[#1F7A4D] text-white"
                      : "border-[#253752] bg-[#0B121E] text-[#9BAAC0] hover:border-[#1F7A4D]/60"
                  }`}
                >
                  {yr}Y
                </button>
              ))}
            </div>
          </div>

          <div className="pt-1 space-y-2">
            <button
              type="button"
              onClick={handleSaveProfile}
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F7A4D] py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#17603B] transition-colors cursor-pointer disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? "Saving..." : "Save to My Partner Profile"}</span>
            </button>
            {saveMessage && (
              <p className="text-xs text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{saveMessage}</span>
              </p>
            )}
            {saveError && <p className="text-xs text-rose-400">{saveError}</p>}
          </div>
        </div>

        {/* Right: Return on Investment & Multi-Year Chart */}
        <div className="lg:col-span-7 rounded-2xl border border-[#253752] bg-[#101A2B] p-6 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-[#253752] bg-[#0B121E] p-3.5">
              <div className="text-[11px] font-semibold text-[#9BAAC0]">
                {intent === "INVEST" ? `Projected ${horizonYears}Y Value` : "Community Asset Value"}
              </div>
              <div className="font-isoko-display mt-1 text-lg sm:text-xl font-bold text-[#F5F7FB] tabular-nums">
                {formatCompactRwf(
                  intent === "INVEST"
                    ? projection.finalYear.projectedInvestorValueRwf
                    : projection.finalYear.herdAssetValueRwf
                )}
              </div>
            </div>

            <div className="rounded-xl border border-[#253752] bg-[#0B121E] p-3.5">
              <div className="text-[11px] font-semibold text-[#9BAAC0]">
                {intent === "INVEST" ? `Projected ROI (${horizonYears}Y)` : "Social Return Ratio"}
              </div>
              <div className="font-isoko-display mt-1 text-lg sm:text-xl font-bold text-[#166534] dark:text-[#86EFAC] tabular-nums">
                {intent === "INVEST"
                  ? `+${projection.totalRoiPct}%`
                  : `${projection.sroiMultiple}x`}
              </div>
            </div>

            <div className="rounded-xl border border-[#253752] bg-[#0B121E] p-3.5">
              <div className="text-[11px] font-semibold text-[#9BAAC0]">
                {intent === "INVEST" ? "Projected Net Gain" : "Families Reached"}
              </div>
              <div className="font-isoko-display mt-1 text-lg sm:text-xl font-bold text-emerald-400 tabular-nums">
                {intent === "INVEST"
                  ? formatCompactRwf(projection.finalYear.projectedGainRwf)
                  : projection.finalYear.cumulativeHouseholds.toLocaleString()}
              </div>
            </div>

            <div className="rounded-xl border border-[#253752] bg-[#0B121E] p-3.5">
              <div className="text-[11px] font-semibold text-[#9BAAC0]">
                Starter Pigs Funded
              </div>
              <div className="font-isoko-display mt-1 text-lg sm:text-xl font-bold text-[#166534] dark:text-[#A7F3D0] tabular-nums">
                {projection.starterPigs.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Theme-aware SVG Bar Chart */}
          <div className="rounded-xl border border-[#253752] bg-[#0B121E] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#F5F7FB]">
                {intent === "INVEST"
                  ? "Illustrative Capital Return & Herd Asset Growth"
                  : "Projected Revolving Herd Value & Household Multiplier"}
              </span>
              <div className="flex items-center gap-3 text-[11px] text-[#9BAAC0]">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#1F7A4D]" />
                  {intent === "INVEST" ? "Projected Return" : "Herd Value"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#8B9892]" />
                  Herd Asset Value
                </span>
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 560 190"
                className="w-full min-w-[380px] h-auto"
                role="img"
                aria-label="Multi-year projected return and revolving herd value chart"
              >
                {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                  const y = 152 - t * 124;
                  return (
                    <line
                      key={t}
                      x1="40"
                      x2="540"
                      y1={y}
                      y2={y}
                      strokeDasharray={t === 0 ? undefined : "3 4"}
                      className="ppr-svg-track"
                      strokeWidth="1"
                    />
                  );
                })}
                {projection.yearly.map((row, idx) => {
                  const groupWidth = 480 / projection.yearly.length;
                  const cx = 50 + idx * groupWidth + groupWidth / 2;
                  const barW = Math.min(34, groupWidth * 0.3);
                  const h1 = Math.max(4, (row.projectedInvestorValueRwf / projection.maxChartVal) * 122);
                  const h2 = Math.max(4, (row.herdAssetValueRwf / projection.maxChartVal) * 122);
                  return (
                    <g key={row.year}>
                      <rect
                        x={cx - barW - 3}
                        y={152 - h1}
                        width={barW}
                        height={h1}
                        rx="4"
                        fill="#1F7A4D"
                      />
                      <rect
                        x={cx + 3}
                        y={152 - h2}
                        width={barW}
                        height={h2}
                        rx="4"
                        fill="#8B9892"
                      />
                      <text
                        x={cx}
                        y="172"
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="700"
                        className="ppr-svg-ink"
                      >
                        Year {row.year}
                      </text>
                      <text
                        x={cx}
                        y="185"
                        textAnchor="middle"
                        fontSize="10"
                        className="ppr-svg-muted"
                      >
                        {row.cumulativeHouseholds} families
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Key Operational & Impact Multipliers */}
          <div className="grid sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl border border-[#253752] bg-[#162338] p-3.5">
              <div className="text-[#9BAAC0]">Cycle 1 Piglet Returns</div>
              <div className="mt-1 text-base font-bold text-[#F5F7FB] tabular-nums">
                {projection.firstCycleReturns} piglets
              </div>
            </div>
            <div className="rounded-xl border border-[#253752] bg-[#162338] p-3.5">
              <div className="text-[#9BAAC0]">Vet Visits Funded ({horizonYears}Y)</div>
              <div className="mt-1 text-base font-bold text-[#F5F7FB] tabular-nums">
                {projection.vetCheckups.toLocaleString()} visits
              </div>
            </div>
            <div className="rounded-xl border border-[#253752] bg-[#162338] p-3.5">
              <div className="text-[#9BAAC0]">Organic Manure ({horizonYears}Y)</div>
              <div className="mt-1 text-base font-bold text-[#F5F7FB] tabular-nums">
                {projection.manureTons} tons
              </div>
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-[#9BAAC0] border-t border-[#253752] pt-3">
            * Model assumptions: 150,000 RWF per starter pig, 2 weaned piglets returned per cycle, 180,000 RWF average grown pig value, and an illustrative {Math.round(EST_ANNUAL_INVESTOR_YIELD_RATE * 100)}% annualized benchmark for co-investment projections. Actual investor returns and payout terms are governed solely by signed partnership agreements.
          </p>
        </div>
      </section>

      {/* Financial Transparency & Cooperative Performance */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Financial Snapshot (Aggregate Only, No PII) */}
        <div className="lg:col-span-5 rounded-2xl border border-[#253752] bg-[#101A2B] p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FFB347]">
            <ShieldCheck className="h-4 w-4 text-[#F68211]" />
            <span>Aggregate Financial Transparency</span>
          </div>
          <h3 className="font-isoko-display text-xl font-bold text-[#F5F7FB]">
            Verified Program Ledger Totals
          </h3>
          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between rounded-xl border border-[#253752] bg-[#0B121E] px-4 py-3">
              <span className="text-[#9BAAC0]">Verified Income &amp; Returns</span>
              <span className="font-bold text-emerald-400 tabular-nums">
                {formatCompactRwf(overview.verifiedIncomeRwf)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-[#253752] bg-[#0B121E] px-4 py-3">
              <span className="text-[#9BAAC0]">Verified Feed Sales</span>
              <span className="font-bold text-[#FFB347] tabular-nums">
                {formatCompactRwf(overview.feedSalesVerifiedRwf)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-[#253752] bg-[#0B121E] px-4 py-3">
              <span className="text-[#9BAAC0]">Approved Disbursements</span>
              <span className="font-bold text-[#F5F7FB] tabular-nums">
                {formatCompactRwf(overview.verifiedDisbursementRwf)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-[#253752] bg-[#0B121E] px-4 py-3">
              <span className="text-[#9BAAC0]">Verified Operating Expenses</span>
              <span className="font-bold text-[#CFD9E8] tabular-nums">
                {formatCompactRwf(overview.verifiedExpenseRwf)}
              </span>
            </div>
          </div>
          <p className="text-[11px] text-[#9BAAC0]">
            Showing verified aggregate totals only. Individual beneficiary names and personal records remain private.
          </p>
        </div>

        {/* Cooperative Performance Table */}
        <div className="lg:col-span-7 rounded-2xl border border-[#253752] bg-[#101A2B] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#F68211]">
                Live Portfolio Breakdown
              </p>
              <h3 className="font-isoko-display text-xl font-bold text-[#F5F7FB]">
                Cooperative Performance
              </h3>
            </div>
            <span className="text-xs text-[#9BAAC0]">
              {overview.cooperatives.length} active groups
            </span>
          </div>

          <div className="overflow-x-auto max-h-[300px] overflow-y-auto rounded-xl border border-[#253752]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#081426] text-[#9BAAC0] sticky top-0">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Cooperative</th>
                  <th className="px-3 py-2.5 font-semibold text-right">Families</th>
                  <th className="px-3 py-2.5 font-semibold text-right">Placed</th>
                  <th className="px-3 py-2.5 font-semibold text-right">Returned</th>
                  <th className="px-4 py-2.5 font-semibold">Pass-On</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#253752]">
                {overview.cooperatives.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-[#9BAAC0]">
                      Cooperative records will appear here as data is synchronized.
                    </td>
                  </tr>
                ) : (
                  overview.cooperatives.map((c) => (
                    <tr key={c.id} className="hover:bg-[#162338] transition-colors">
                      <td className="px-4 py-2.5">
                        <div className="font-semibold text-[#F5F7FB]">{c.name}</div>
                        <div className="text-[11px] text-[#9BAAC0]">{c.area}</div>
                      </td>
                      <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-[#F5F7FB]">
                        {c.familiesSupported}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-[#CFD9E8]">
                        {c.pigsReceived}
                      </td>
                      <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-[#F68211]">
                        {c.pigsReturned}
                      </td>
                      <td className="px-4 py-2.5 w-28">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 flex-1 rounded-full bg-[#18263D] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#F68211]"
                              style={{ width: `${c.returnProgressPct}%` }}
                            />
                          </div>
                          <span className="text-[11px] tabular-nums text-[#9BAAC0] w-8 text-right">
                            {c.returnProgressPct}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Direct Investor Relations Contact & Inquiry */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-2xl border border-[#253752] bg-[#081426]/60 p-6 sm:p-8 space-y-4">
          <h3 className="font-isoko-display text-xl font-bold text-[#F5F7FB]">
            Investor Relations Desk
          </h3>
          <p className="text-xs sm:text-sm text-[#9BAAC0] leading-relaxed">
            Request signed term sheets, audited quarterly impact reports, field visit scheduling, or cooperative co-investment packages directly from leadership.
          </p>
          <div className="space-y-3 pt-1">
            <a
              href="mailto:pigprojectfund@gmail.com"
              className="flex items-center gap-2.5 text-sm font-medium text-[#F5F7FB] hover:text-[#FFB347] transition-colors"
            >
              <Mail className="h-4 w-4 text-[#F68211]" />
              <span>pigprojectfund@gmail.com</span>
            </a>
            <a
              href="https://wa.me/250723729454"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 text-sm font-medium text-[#F5F7FB] hover:text-[#FFB347] transition-colors"
            >
              <MessageCircle className="h-4 w-4 text-[#F68211]" />
              <span>WhatsApp: +250 723 729 454</span>
            </a>
            <a
              href="tel:+250781219911"
              className="flex items-center gap-2.5 text-sm font-medium text-[#F5F7FB] hover:text-[#FFB347] transition-colors"
            >
              <Phone className="h-4 w-4 text-[#F68211]" />
              <span>Tel: +250 781 219 911</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-[#253752] bg-[#101A2B] p-6 sm:p-8">
          <h3 className="font-isoko-display text-xl font-bold text-[#F5F7FB]">
            Request Investor Report or Co-Investment Call
          </h3>
          <p className="mt-1 mb-5 text-xs sm:text-sm text-[#9BAAC0]">
            Messages go directly to Pig Project Rwanda executive leadership.
          </p>
          <PublicInquiryForm mode="partner" />
        </div>
      </section>
    </div>
  );
}

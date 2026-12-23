"use client";

import { useMemo, useState } from "react";
import { ShieldCheck } from "lucide-react";
import type {
  PublicBeneficiarySummary,
  PublicCooperativeSummary,
  PublicProjectAreaSummary,
} from "@/lib/public-portal-types";

interface BeneficiariesStatsViewProps {
  totalBeneficiaries: number;
  totalPigsDistributed: number;
  returnedPiglets: number;
  litterbornCount?: number;
  cooperatives: PublicCooperativeSummary[];
  beneficiaries: PublicBeneficiarySummary[];
  projectAreaSummaries?: PublicProjectAreaSummary[];
  onSelectCooperative?: (coopId: string) => void;
}

const STAGE_META = [
  {
    key: "Completed" as const,
    label: "Completed Pass-On",
    color: "#F68211",
    desc: "Returned piglets to pass forward",
  },
  {
    key: "In Progress" as const,
    label: "In Progress / Breeding",
    color: "#FFB347",
    desc: "Litters born or partial returns logged",
  },
  {
    key: "Raising" as const,
    label: "Raising Starter Pig",
    color: "#38BDF8",
    desc: "Caring for allocated starter pig",
  },
  {
    key: "Registered" as const,
    label: "Registered & Ready",
    color: "#64748B",
    desc: "Enrolled in cooperative queue",
  },
];

export function BeneficiariesStatsView({
  totalBeneficiaries,
  totalPigsDistributed,
  returnedPiglets,
  litterbornCount = 0,
  cooperatives,
  beneficiaries,
  projectAreaSummaries = [],
  onSelectCooperative,
}: BeneficiariesStatsViewProps) {
  const [selectedDistrict, setSelectedDistrict] = useState<string>("ALL");

  const districts = useMemo(() => {
    const set = new Set<string>();
    for (const c of cooperatives) {
      if (c.district?.trim()) set.add(c.district.trim());
    }
    for (const b of beneficiaries) {
      if (b.district?.trim()) set.add(b.district.trim());
    }
    return Array.from(set).sort();
  }, [cooperatives, beneficiaries]);

  const filteredCooperatives = useMemo(() => {
    if (selectedDistrict === "ALL") return cooperatives;
    return cooperatives.filter(
      (c) => c.district?.trim().toLowerCase() === selectedDistrict.toLowerCase()
    );
  }, [cooperatives, selectedDistrict]);

  const filteredBeneficiaries = useMemo(() => {
    if (selectedDistrict === "ALL") return beneficiaries;
    return beneficiaries.filter(
      (b) => b.district?.trim().toLowerCase() === selectedDistrict.toLowerCase()
    );
  }, [beneficiaries, selectedDistrict]);

  const effectiveTotalFamilies =
    selectedDistrict === "ALL"
      ? Math.max(totalBeneficiaries, beneficiaries.length)
      : filteredBeneficiaries.length;

  const effectivePigsDistributed =
    selectedDistrict === "ALL"
      ? totalPigsDistributed
      : filteredCooperatives.reduce((s, c) => s + c.pigsReceived, 0);

  const effectivePigletsReturned =
    selectedDistrict === "ALL"
      ? returnedPiglets
      : filteredCooperatives.reduce((s, c) => s + c.pigsReturned, 0);

  // Stage counts from actual beneficiary records
  const stageCounts = useMemo(() => {
    const counts: Record<"Completed" | "In Progress" | "Raising" | "Registered", number> = {
      Completed: 0,
      "In Progress": 0,
      Raising: 0,
      Registered: 0,
    };
    for (const b of filteredBeneficiaries) {
      counts[b.statusLabel] = (counts[b.statusLabel] ?? 0) + 1;
    }
    return counts;
  }, [filteredBeneficiaries]);

  // Gender breakdown (only aggregate numbers, never personal names)
  const genderStats = useMemo(() => {
    if (selectedDistrict === "ALL" && projectAreaSummaries.length > 0) {
      const female = projectAreaSummaries.reduce((s, a) => s + a.female, 0);
      const male = projectAreaSummaries.reduce((s, a) => s + a.male, 0);
      const other = projectAreaSummaries.reduce((s, a) => s + a.genderNotStated, 0);
      if (female + male > 0) {
        return { female, male, other };
      }
    }
    let female = 0;
    let male = 0;
    let other = 0;
    for (const b of filteredBeneficiaries) {
      const g = (b.gender ?? "").trim().toLowerCase();
      if (g === "f" || g === "female" || g === "woman") female++;
      else if (g === "m" || g === "male" || g === "man") male++;
      else other++;
    }
    return { female, male, other };
  }, [filteredBeneficiaries, projectAreaSummaries, selectedDistrict]);

  // SVG Donut chart arc math
  const donutTotal = Math.max(
    1,
    stageCounts.Completed +
      stageCounts["In Progress"] +
      stageCounts.Raising +
      stageCounts.Registered
  );
  const radius = 64;
  const circumference = 2 * Math.PI * radius;

  const donutSegments = useMemo(() => {
    return STAGE_META.reduce<
      Array<{
        key: string;
        label: string;
        color: string;
        desc: string;
        count: number;
        pct: number;
        dashLength: number;
        dashOffset: number;
      }>
    >((acc, stage) => {
      const count = stageCounts[stage.key];
      const pct = Math.round((count / donutTotal) * 100);
      const dashLength = (count / donutTotal) * circumference;
      const prevLength = acc.reduce((sum, s) => sum + s.dashLength, 0);
      acc.push({
        ...stage,
        count,
        pct,
        dashLength,
        dashOffset: -prevLength,
      });
      return acc;
    }, []);
  }, [stageCounts, donutTotal, circumference]);

  // Cooperative visual bar chart scaling
  const coopRows = useMemo(() => {
    const sorted = [...filteredCooperatives].sort(
      (a, b) => b.familiesSupported - a.familiesSupported || b.memberCount - a.memberCount
    );
    const maxCount = Math.max(
      1,
      ...sorted.map((c) => Math.max(c.familiesSupported, c.memberCount, c.pigsReceived))
    );
    return sorted.map((c) => ({
      id: c.id,
      name: c.name,
      area: [c.cell, c.sector, c.district].filter(Boolean).join(" · "),
      families: Math.max(c.familiesSupported, c.memberCount),
      pigsReceived: c.pigsReceived,
      pigsReturned: c.pigsReturned,
      familyPct: Math.round(
        (Math.max(c.familiesSupported, c.memberCount) / maxCount) * 100
      ),
      receivedPct: Math.round((c.pigsReceived / maxCount) * 100),
      returnedPct: Math.round((c.pigsReturned / maxCount) * 100),
    }));
  }, [filteredCooperatives]);

  const activeRaisingCount =
    stageCounts.Raising + stageCounts["In Progress"] + stageCounts.Completed;

  return (
    <div className="space-y-8">
      {/* Header & District Filter */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.22em] text-[#F68211] mb-2">
            Beneficiary Statistics &amp; Numbers
          </div>
          <h1 className="font-isoko-display text-3xl sm:text-5xl font-bold text-[#F5F7FB]">
            Beneficiaries <span className="isoko-text-gradient">in Numbers</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#9BAAC0]">
            Complete numerical overview and visual cycle diagrams showing how households participate across Rwanda—no individual names are shown publicly.
          </p>
        </div>

        {districts.length > 1 && (
          <div className="flex items-center gap-2">
            <label
              htmlFor="beneficiaries-district-filter"
              className="text-xs font-semibold text-[#9BAAC0]"
            >
              District:
            </label>
            <select
              id="beneficiaries-district-filter"
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="rounded-xl border border-[#253752] bg-[#101A2B] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#F5F7FB] outline-none focus:border-[#F68211] cursor-pointer"
            >
              <option value="ALL">All Districts ({totalBeneficiaries})</option>
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* 1. Headline Beneficiary Numbers */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#253752] bg-[#101A2B] p-5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9BAAC0]">
            Total Beneficiaries
          </div>
          <div className="font-isoko-display mt-2 text-3xl sm:text-4xl font-bold tabular-nums text-[#F5F7FB]">
            {effectiveTotalFamilies.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-[#FFB347]">Enrolled rural households</div>
        </div>

        <div className="rounded-2xl border border-[#253752] bg-[#101A2B] p-5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9BAAC0]">
            Active Cooperatives
          </div>
          <div className="font-isoko-display mt-2 text-3xl sm:text-4xl font-bold tabular-nums text-[#F5F7FB]">
            {filteredCooperatives.length.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-[#9BAAC0]">Community cell groups</div>
        </div>

        <div className="rounded-2xl border border-[#253752] bg-[#101A2B] p-5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9BAAC0]">
            Starter Pigs Placed
          </div>
          <div className="font-isoko-display mt-2 text-3xl sm:text-4xl font-bold tabular-nums text-[#F5F7FB]">
            {effectivePigsDistributed.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-[#9BAAC0]">
            {litterbornCount > 0
              ? `${litterbornCount.toLocaleString()} offspring born`
              : "Vaccinated & ear-tagged"}
          </div>
        </div>

        <div className="rounded-2xl border border-[#253752] bg-[#101A2B] p-5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9BAAC0]">
            Piglets Returned
          </div>
          <div className="font-isoko-display mt-2 text-3xl sm:text-4xl font-bold tabular-nums text-[#F68211]">
            {effectivePigletsReturned.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-[#FFB347]">Passed forward to neighbors</div>
        </div>
      </div>

      {/* 2. DRAWING: Visual Revolving Flow Diagram (How It Works Step-by-Step) */}
      <div className="rounded-2xl border border-[#253752] bg-[#081426] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#F68211]">
              Visual Process Drawing
            </span>
            <h2 className="font-isoko-display mt-1 text-2xl sm:text-3xl font-bold text-[#F5F7FB]">
              How Our Beneficiaries Grow Together
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#253752] bg-[#101A2B] px-3 py-1.5 text-xs text-[#9BAAC0]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#F68211]" />
            <span>Aggregate public statistics only</span>
          </span>
        </div>

        {/* SVG Illustrated Revolving Cycle Diagram */}
        <div className="w-full overflow-x-auto">
          <svg
            viewBox="0 0 1000 290"
            role="img"
            aria-label="Illustration of the 4-stage revolving pig fund showing enrolled families, starter pig distribution, breeding litters, and pass-on piglet returns"
            className="w-full min-w-[680px] h-auto"
          >
            <defs>
              <linearGradient id="pprFlowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#F68211" />
                <stop offset="50%" stopColor="#FFB347" />
                <stop offset="100%" stopColor="#F68211" />
              </linearGradient>
              <marker
                id="pprArrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#F68211" />
              </marker>
            </defs>

            {/* Connecting Flow Arrows between the 4 stages */}
            <path
              d="M 218 115 L 266 115"
              stroke="url(#pprFlowGrad)"
              strokeWidth="3"
              strokeDasharray="6 5"
              markerEnd="url(#pprArrow)"
            />
            <path
              d="M 468 115 L 516 115"
              stroke="url(#pprFlowGrad)"
              strokeWidth="3"
              strokeDasharray="6 5"
              markerEnd="url(#pprArrow)"
            />
            <path
              d="M 718 115 L 766 115"
              stroke="url(#pprFlowGrad)"
              strokeWidth="3"
              strokeDasharray="6 5"
              markerEnd="url(#pprArrow)"
            />

            {/* Return Loop Arrow along the bottom back to Step 1 */}
            <path
              d="M 885 215 C 885 268, 115 268, 115 218"
              fill="none"
              stroke="#FFB347"
              strokeWidth="2.5"
              strokeDasharray="7 5"
              markerEnd="url(#pprArrow)"
            />
            <rect x="340" y="246" width="320" height="28" rx="14" className="ppr-svg-pill" />
            <text
              x="500"
              y="264"
              textAnchor="middle"
              fill="#D97706"
              fontSize="12"
              fontWeight="700"
              letterSpacing="0.8"
            >
              2 PIGLETS PASSED FORWARD TO NEXT FAMILY
            </text>

            {/* STEP 1 CARD: Enrolled Families */}
            <g transform="translate(20, 20)">
              <rect
                width="195"
                height="190"
                rx="18"
                strokeWidth="1.5"
                className="ppr-svg-card"
              />
              {/* House + Family Drawing */}
              <g transform="translate(57, 22)">
                <path
                  d="M 40 6 L 74 32 L 66 32 L 66 64 L 14 64 L 14 32 L 6 32 Z"
                  fill="#F68211"
                  fillOpacity="0.18"
                  stroke="#F68211"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <circle cx="40" cy="40" r="6" fill="#F59E0B" />
                <path
                  d="M 28 58 C 28 50, 52 50, 52 58"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </g>
              <text
                x="97"
                y="112"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                letterSpacing="1.2"
                className="ppr-svg-muted"
              >
                1. ENROLLED
              </text>
              <text
                x="97"
                y="146"
                textAnchor="middle"
                fontSize="30"
                fontWeight="800"
                className="ppr-svg-ink"
              >
                {effectiveTotalFamilies.toLocaleString()}
              </text>
              <text x="97" y="168" textAnchor="middle" fontSize="12" className="ppr-svg-muted">
                Households Joined
              </text>
            </g>

            {/* STEP 2 CARD: Starter Pig Handover */}
            <g transform="translate(270, 20)">
              <rect
                width="195"
                height="190"
                rx="18"
                strokeWidth="1.5"
                className="ppr-svg-card"
              />
              {/* Pig Illustration Drawing */}
              <g transform="translate(52, 24)">
                <ellipse
                  cx="45"
                  cy="36"
                  rx="28"
                  ry="20"
                  fill="#FFB347"
                  fillOpacity="0.22"
                  stroke="#F59E0B"
                  strokeWidth="2.5"
                />
                <circle cx="72" cy="34" r="7" stroke="#F59E0B" strokeWidth="2.5" className="ppr-svg-card" />
                <circle cx="74" cy="34" r="1.8" fill="#F68211" />
                <path d="M 55 17 L 63 8 L 66 20" fill="#FFB347" fillOpacity="0.3" stroke="#F59E0B" strokeWidth="2" />
                <path d="M 17 30 C 10 26, 9 35, 16 36" fill="none" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
                <line x1="30" y1="53" x2="30" y2="64" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
                <line x1="58" y1="53" x2="58" y2="64" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
                {/* Ear tag */}
                <rect x="57" y="19" width="6" height="8" rx="1.5" fill="#F68211" />
              </g>
              <text
                x="97"
                y="112"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                letterSpacing="1.2"
                className="ppr-svg-muted"
              >
                2. PIG HANDOVER
              </text>
              <text
                x="97"
                y="146"
                textAnchor="middle"
                fontSize="30"
                fontWeight="800"
                className="ppr-svg-ink"
              >
                {effectivePigsDistributed.toLocaleString()}
              </text>
              <text x="97" y="168" textAnchor="middle" fontSize="12" className="ppr-svg-muted">
                Starter Pigs Placed
              </text>
            </g>

            {/* STEP 3 CARD: Breeding & Raising */}
            <g transform="translate(520, 20)">
              <rect
                width="195"
                height="190"
                rx="18"
                strokeWidth="1.5"
                className="ppr-svg-card"
              />
              {/* Growth / Care / Vet Shield Drawing */}
              <g transform="translate(57, 22)">
                <path
                  d="M 40 6 L 68 18 L 68 38 C 68 54, 54 65, 40 70 C 26 65, 12 54, 12 38 L 12 18 Z"
                  fill="#0284C7"
                  fillOpacity="0.16"
                  stroke="#0EA5E9"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M 28 38 L 36 46 L 54 28"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
              <text
                x="97"
                y="112"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                letterSpacing="1.2"
                className="ppr-svg-muted"
              >
                3. RAISING &amp; CARE
              </text>
              <text
                x="97"
                y="146"
                textAnchor="middle"
                fill="#0284C7"
                fontSize="30"
                fontWeight="800"
              >
                {activeRaisingCount.toLocaleString()}
              </text>
              <text x="97" y="168" textAnchor="middle" fontSize="12" className="ppr-svg-muted">
                Active Raising Households
              </text>
            </g>

            {/* STEP 4 CARD: Pass-On Returns */}
            <g transform="translate(770, 20)">
              <rect
                width="205"
                height="190"
                rx="18"
                strokeWidth="1.8"
                className="ppr-svg-card-accent"
              />
              {/* Twin Piglets / Cycle Arrows Drawing */}
              <g transform="translate(62, 22)">
                <circle
                  cx="40"
                  cy="36"
                  r="27"
                  fill="#F68211"
                  fillOpacity="0.18"
                  stroke="#F68211"
                  strokeWidth="2.5"
                />
                <path
                  d="M 27 33 A 14 14 0 0 1 52 30 M 53 39 A 14 14 0 0 1 28 42"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <polygon points="52,24 56,33 46,32" fill="#F59E0B" />
                <polygon points="28,48 24,39 34,40" fill="#F59E0B" />
              </g>
              <text
                x="102"
                y="112"
                textAnchor="middle"
                fill="#D97706"
                fontSize="11"
                fontWeight="700"
                letterSpacing="1.2"
              >
                4. REVOLVING RETURN
              </text>
              <text
                x="102"
                y="146"
                textAnchor="middle"
                fill="#F68211"
                fontSize="30"
                fontWeight="800"
              >
                {effectivePigletsReturned.toLocaleString()}
              </text>
              <text x="102" y="168" textAnchor="middle" fontSize="12" className="ppr-svg-muted">
                Piglets Returned
              </text>
            </g>
          </svg>
        </div>
      </div>

      {/* 3. DRAWING GRID: Stage Donut Chart + Cooperative Bar Chart */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: SVG Donut Chart Drawing of Beneficiary Stages */}
        <div className="lg:col-span-5 rounded-2xl border border-[#253752] bg-[#101A2B] p-6 sm:p-7 flex flex-col justify-between space-y-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FFB347]">
              Status Distribution Chart
            </span>
            <h3 className="font-isoko-display mt-1 text-xl sm:text-2xl font-bold text-[#F5F7FB]">
              Beneficiary Progress Breakdown
            </h3>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-6">
            <div className="relative shrink-0">
              <svg
                width="172"
                height="172"
                viewBox="0 0 172 172"
                role="img"
                aria-label="Donut chart of beneficiary status counts"
              >
                <circle
                  cx="86"
                  cy="86"
                  r={radius}
                  fill="none"
                  strokeWidth="20"
                  className="ppr-svg-track"
                />
                <g transform="rotate(-90 86 86)">
                  {donutSegments.map((seg) =>
                    seg.count > 0 ? (
                      <circle
                        key={seg.key}
                        cx="86"
                        cy="86"
                        r={radius}
                        fill="none"
                        stroke={seg.color}
                        strokeWidth="20"
                        strokeDasharray={`${seg.dashLength} ${circumference}`}
                        strokeDashoffset={seg.dashOffset}
                        strokeLinecap="butt"
                      />
                    ) : null
                  )}
                </g>
                <text
                  x="86"
                  y="82"
                  textAnchor="middle"
                  fontSize="26"
                  fontWeight="800"
                  className="ppr-svg-ink"
                >
                  {effectiveTotalFamilies.toLocaleString()}
                </text>
                <text
                  x="86"
                  y="102"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  className="ppr-svg-muted"
                >
                  FAMILIES
                </text>
              </svg>
            </div>

            <div className="w-full space-y-3">
              {donutSegments.map((seg) => (
                <div
                  key={seg.key}
                  className="rounded-xl border border-[#253752] bg-[#0B121E] p-3"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-2 font-semibold text-[#F5F7FB]">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span>{seg.label}</span>
                    </span>
                    <span className="font-bold tabular-nums text-[#F5F7FB]">
                      {seg.count.toLocaleString()}{" "}
                      <span className="text-[#9BAAC0] font-normal">({seg.pct}%)</span>
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-[#18263D] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${seg.pct}%`,
                        backgroundColor: seg.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Gender / Participation Visual Bar if available */}
          {genderStats.female + genderStats.male > 0 && (
            <div className="rounded-xl border border-[#253752] bg-[#081426] p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-[#FFB347]">Household Participation Ratio</span>
                <span className="text-[#9BAAC0] tabular-nums">
                  {genderStats.female.toLocaleString()} Women &middot;{" "}
                  {genderStats.male.toLocaleString()} Men
                </span>
              </div>
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#18263D]">
                <div
                  style={{
                    width: `${Math.round(
                      (genderStats.female /
                        Math.max(1, genderStats.female + genderStats.male)) *
                        100
                    )}%`,
                  }}
                  className="bg-[#F68211]"
                  title="Women beneficiaries"
                />
                <div
                  style={{
                    width: `${Math.round(
                      (genderStats.male /
                        Math.max(1, genderStats.female + genderStats.male)) *
                        100
                    )}%`,
                  }}
                  className="bg-[#38BDF8]"
                  title="Men beneficiaries"
                />
              </div>
            </div>
          )}
        </div>

        {/* Right: Visual Bar Chart Drawing of Beneficiary Numbers by Cooperative */}
        <div className="lg:col-span-7 rounded-2xl border border-[#253752] bg-[#101A2B] p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#F68211]">
                Cooperative Breakdown Drawing
              </span>
              <h3 className="font-isoko-display mt-1 text-xl sm:text-2xl font-bold text-[#F5F7FB]">
                Beneficiaries &amp; Livestock by Cooperative
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold text-[#9BAAC0]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#F68211]" />
                Families
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#38BDF8]" />
                Pigs Placed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#FFB347]" />
                Returned
              </span>
            </div>
          </div>

          {coopRows.length === 0 ? (
            <div className="rounded-xl border border-[#253752] bg-[#0B121E] p-8 text-center text-sm text-[#9BAAC0]">
              No cooperative numbers available for this district filter.
            </div>
          ) : (
            <div className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1">
              {coopRows.map((row) => (
                <div
                  key={row.id}
                  onClick={() => onSelectCooperative?.(row.id)}
                  className={`rounded-xl border border-[#253752] bg-[#0B121E] p-4 transition-colors ${
                    onSelectCooperative
                      ? "hover:border-[#F68211] cursor-pointer"
                      : ""
                  }`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#F5F7FB] truncate">
                        {row.name}
                      </div>
                      {row.area && (
                        <div className="text-[11px] text-[#9BAAC0] truncate">
                          {row.area}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs font-semibold tabular-nums shrink-0">
                      <span className="text-[#F68211]">{row.families} families</span>
                      <span className="text-[#38BDF8]">{row.pigsReceived} pigs</span>
                      <span className="text-[#FFB347]">{row.pigsReturned} returned</span>
                    </div>
                  </div>

                  {/* Visual Horizontal Drawing Bars */}
                  <div className="space-y-1.5">
                    <div className="h-2 w-full rounded-full bg-[#18263D] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#F68211] transition-all duration-500"
                        style={{ width: `${Math.max(row.familyPct, row.families > 0 ? 4 : 0)}%` }}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="h-1.5 w-full rounded-full bg-[#18263D] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#38BDF8] transition-all duration-500"
                          style={{
                            width: `${Math.max(row.receivedPct, row.pigsReceived > 0 ? 4 : 0)}%`,
                          }}
                        />
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#18263D] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#FFB347] transition-all duration-500"
                          style={{
                            width: `${Math.max(row.returnedPct, row.pigsReturned > 0 ? 4 : 0)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

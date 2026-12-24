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

export function BeneficiariesStatsView({
  totalBeneficiaries,
  totalPigsDistributed,
  returnedPiglets,
  litterbornCount = 0,
  cooperatives,
  beneficiaries,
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

  const activeRaisingCount =
    stageCounts.Raising + stageCounts["In Progress"] + stageCounts.Completed;

  return (
    <div className="space-y-8">
      {/* Header & District Filter */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-isoko-display text-3xl sm:text-5xl font-bold text-[#F5F7FB]">
            Beneficiaries <span className="isoko-text-gradient">in Numbers</span>
          </h1>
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
                <stop offset="0%" stopColor="#1F7A4D" />
                <stop offset="50%" stopColor="#4ADE80" />
                <stop offset="100%" stopColor="#1F7A4D" />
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
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1F7A4D" />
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
              stroke="#228B4E"
              strokeWidth="2.5"
              strokeDasharray="7 5"
              markerEnd="url(#pprArrow)"
            />
            <rect x="340" y="246" width="320" height="28" rx="14" className="ppr-svg-pill" />
            <text
              x="500"
              y="264"
              textAnchor="middle"
              className="ppr-svg-ink"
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
                  fill="#1F7A4D"
                  fillOpacity="0.16"
                  stroke="#1F7A4D"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <circle cx="40" cy="40" r="6" fill="#228B4E" />
                <path
                  d="M 28 58 C 28 50, 52 50, 52 58"
                  fill="none"
                  stroke="#228B4E"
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
                  fill="#86EFAC"
                  fillOpacity="0.28"
                  stroke="#1F7A4D"
                  strokeWidth="2.5"
                />
                <circle cx="72" cy="34" r="7" stroke="#1F7A4D" strokeWidth="2.5" className="ppr-svg-card" />
                <circle cx="74" cy="34" r="1.8" fill="#1F7A4D" />
                <path d="M 55 17 L 63 8 L 66 20" fill="#86EFAC" fillOpacity="0.35" stroke="#1F7A4D" strokeWidth="2" />
                <path d="M 17 30 C 10 26, 9 35, 16 36" fill="none" stroke="#1F7A4D" strokeWidth="2.2" strokeLinecap="round" />
                <line x1="30" y1="53" x2="30" y2="64" stroke="#1F7A4D" strokeWidth="2.8" strokeLinecap="round" />
                <line x1="58" y1="53" x2="58" y2="64" stroke="#1F7A4D" strokeWidth="2.8" strokeLinecap="round" />
                {/* Ear tag */}
                <rect x="57" y="19" width="6" height="8" rx="1.5" fill="#228B4E" />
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
                  fill="#6B7280"
                  fillOpacity="0.16"
                  stroke="#5E676C"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M 28 38 L 36 46 L 54 28"
                  fill="none"
                  stroke="#1F7A4D"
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
                className="ppr-svg-ink"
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
                  fill="#1F7A4D"
                  fillOpacity="0.16"
                  stroke="#1F7A4D"
                  strokeWidth="2.5"
                />
                <path
                  d="M 27 33 A 14 14 0 0 1 52 30 M 53 39 A 14 14 0 0 1 28 42"
                  fill="none"
                  stroke="#228B4E"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <polygon points="52,24 56,33 46,32" fill="#228B4E" />
                <polygon points="28,48 24,39 34,40" fill="#228B4E" />
              </g>
              <text
                x="102"
                y="112"
                textAnchor="middle"
                fill="#1F7A4D"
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
                fill="#228B4E"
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
    </div>
  );
}

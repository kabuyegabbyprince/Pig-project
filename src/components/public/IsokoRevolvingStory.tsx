"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, RefreshCw, ShieldCheck, Sprout, Users } from "lucide-react";

interface StoryStep {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  description: string;
  metricLabel: string;
  metricValue: string;
  accent: string;
}

const STORY_DURATION_MS = 5200;

export function IsokoRevolvingStory({
  totalBeneficiaries,
  totalPigsDistributed,
  returnedPiglets,
  cooperativesCount,
}: {
  totalBeneficiaries: number;
  totalPigsDistributed: number;
  returnedPiglets: number;
  cooperativesCount: number;
}) {
  const steps: StoryStep[] = [
    {
      id: "select",
      num: "01",
      title: "Select & Prepare Families",
      subtitle: "Household readiness & cooperative onboarding",
      description:
        "Cell committees and local cooperative leaders identify ready households across Gasabo District and verify clean, biosecure pig housing before allocation.",
      metricLabel: "Families Registered",
      metricValue: totalBeneficiaries.toLocaleString(),
      accent: "#1F7A4D",
    },
    {
      id: "deliver",
      num: "02",
      title: "Deliver Starter Pigs",
      subtitle: "Vaccinated, ear-tagged breeding stock",
      description:
        "Every selected household receives a healthy starter pig with IHERENA tracking, baseline clinical clearance, and documented cooperative handover.",
      metricLabel: "Pigs Distributed",
      metricValue: totalPigsDistributed.toLocaleString(),
      accent: "#2E8B57",
    },
    {
      id: "care",
      num: "03",
      title: "Vet Care & Cooperative Growth",
      subtitle: "Monthly checkups & shared accountability",
      description:
        "Field veterinarians provide routine vaccinations, feed guidance, and breeding checks across active cooperatives while manure boosts household crop yields.",
      metricLabel: "Active Cooperatives",
      metricValue: cooperativesCount.toLocaleString(),
      accent: "#1F7A4D",
    },
    {
      id: "return",
      num: "04",
      title: "Return 2 Piglets Forward",
      subtitle: "Revolving cycle multiplies impact forever",
      description:
        "After farrowing, each family returns two healthy weaned piglets into the revolving fund to launch neighboring households—keeping full ownership of their sow.",
      metricLabel: "Piglets Returned",
      metricValue: returnedPiglets.toLocaleString(),
      accent: "#2E8B57",
    },
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % steps.length);
    }, STORY_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [paused, steps.length]);

  const activeStep = steps[activeIndex];
  const goTo = (index: number) => {
    setActiveIndex(((index % steps.length) + steps.length) % steps.length);
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-[#253752] bg-[#101A2B] shadow-2xl">
      <div className="grid lg:grid-cols-12">
        {/* Left: Animated SVG Story Stage */}
        <div
          className={`story-stage lg:col-span-6 relative min-h-[300px] sm:min-h-[360px] flex flex-col justify-between p-6 sm:p-8 bg-gradient-to-br from-[#081426] via-[#121212] to-[#0B121E] border-b lg:border-b-0 lg:border-r border-[#253752] overflow-hidden ${
            paused ? "is-still" : ""
          }`}
        >
          {/* Ambient radial light-green & grey glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-[#1F7A4D]/18 blur-3xl story-pulse"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-[#86EFAC]/18 blur-3xl story-drift"
          />

          <div className="relative z-10 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#166534] dark:text-[#86EFAC]">
              Stage {activeStep.num} / 04
            </span>
            <span className="text-xs font-semibold text-[#9BAAC0]">
              1 &rarr; 2 Revolving Cycle
            </span>
          </div>

          {/* Animated SVG Route / Cycle Illustration */}
          <div className="relative z-10 my-4 flex-1 flex items-center justify-center">
            <svg
              key={activeStep.id}
              viewBox="0 0 420 200"
              className="w-full max-w-[420px] h-auto overflow-visible"
              aria-hidden="true"
            >
              {/* Soft background grid rings */}
              <circle
                cx="210"
                cy="100"
                r="78"
                fill="none"
                strokeDasharray="4 6"
                className="story-drift ppr-svg-ring"
              />
              <circle
                cx="210"
                cy="100"
                r="52"
                fill="none"
                stroke="rgba(31,122,77,0.3)"
                strokeWidth="1.5"
              />

              {/* Animated dashed flow curve connecting all 4 milestones */}
              <path
                d="M 42 132 C 110 26, 175 162, 240 64 C 292 14, 338 148, 378 86"
                fill="none"
                strokeWidth="3"
                strokeLinecap="round"
                className="ppr-svg-route-base"
              />
              <path
                d="M 42 132 C 110 26, 175 162, 240 64 C 292 14, 338 148, 378 86"
                fill="none"
                stroke="#1F7A4D"
                strokeWidth="3"
                strokeLinecap="round"
                className="route-draw"
              />

              {/* 4 Milestone Nodes */}
              {[
                { x: 42, y: 132, label: "Select", idx: 0 },
                { x: 148, y: 98, label: "Deliver", idx: 1 },
                { x: 262, y: 60, label: "Care", idx: 2 },
                { x: 378, y: 86, label: "Return 2", idx: 3 },
              ].map((node) => {
                const isActive = node.idx === activeIndex;
                const isDone = node.idx < activeIndex;
                return (
                  <g key={node.label} className={isActive ? "story-pop" : ""}>
                    {isActive && (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="24"
                        fill="rgba(31,122,77,0.22)"
                        className="story-pulse"
                      />
                    )}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isActive ? 15 : 11}
                      fill={isActive ? "#1F7A4D" : isDone ? "#86EFAC" : undefined}
                      stroke={isActive ? "#FFFFFF" : isDone ? "#1F7A4D" : undefined}
                      strokeWidth={isActive ? 2.5 : 1.5}
                      className={!isActive && !isDone ? "ppr-svg-node-idle" : ""}
                    />
                    <text
                      x={node.x}
                      y={node.y + 4}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill={isActive ? "#FFFFFF" : isDone ? "#0A0D0B" : undefined}
                      className={!isActive && !isDone ? "ppr-svg-muted" : ""}
                    >
                      {node.idx + 1}
                    </text>
                    <text
                      x={node.x}
                      y={node.y + 34}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight={isActive ? "700" : "500"}
                      className={isActive ? "ppr-svg-ink" : "ppr-svg-muted"}
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}

              {/* Animated upward bars symbolizing growing household herd */}
              <g className="story-grow" style={{ transformOrigin: "210px 186px" }}>
                <rect x="172" y="168" width="14" height="18" rx="3" fill="rgba(31,122,77,0.4)" />
                <rect x="194" y="156" width="14" height="30" rx="3" fill="rgba(31,122,77,0.68)" />
                <rect x="216" y="142" width="14" height="44" rx="3" fill="#1F7A4D" />
                <rect x="238" y="128" width="14" height="58" rx="3" fill="#4ADE80" />
              </g>
            </svg>
          </div>

          {/* Stage Progress Bar + Live Metric */}
          <div className="relative z-10 space-y-3">
            <div className="flex items-end justify-between gap-4">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9BAAC0]">
                  {activeStep.metricLabel}
                </div>
                <div className="font-isoko-display text-3xl font-bold text-[#F5F7FB] tabular-nums story-enter" key={`${activeStep.id}-val`}>
                  {activeStep.metricValue}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous stage"
                  onClick={() => goTo(activeIndex - 1)}
                  className="story-btn text-[#F5F7FB] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label={paused ? "Play story animation" : "Pause story animation"}
                  onClick={() => setPaused((p) => !p)}
                  className="story-btn text-[#F5F7FB] cursor-pointer"
                >
                  {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  aria-label="Next stage"
                  onClick={() => goTo(activeIndex + 1)}
                  className="story-btn text-[#F5F7FB] cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {steps.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goTo(idx)}
                  aria-label={`Jump to stage ${s.num}: ${s.title}`}
                  className="h-1.5 w-full overflow-hidden rounded-full bg-slate-300/70 dark:bg-white/15 cursor-pointer"
                >
                  {idx < activeIndex && <span className="block h-full w-full bg-[#86EFAC]" />}
                  {idx === activeIndex && (
                    <span
                      key={`${s.id}-${paused ? "paused" : "run"}`}
                      style={{
                        animationDuration: `${STORY_DURATION_MS}ms`,
                        animationPlayState: paused ? "paused" : "running",
                      }}
                      className="story-progress block h-full w-full bg-[#1F7A4D]"
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Step Details & Selector List */}
        <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
          <div key={activeStep.id} className="story-enter space-y-3">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#166534] dark:text-[#86EFAC]">
              {activeStep.subtitle}
            </div>
            <h3 className="font-isoko-display text-2xl sm:text-3xl font-bold text-[#F5F7FB]">
              {activeStep.title}
            </h3>
            <p className="text-sm sm:text-base leading-relaxed text-[#9BAAC0]">
              {activeStep.description}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {steps.map((step, idx) => {
              const active = idx === activeIndex;
              const Icon =
                idx === 0
                  ? Users
                  : idx === 1
                  ? Sprout
                  : idx === 2
                  ? ShieldCheck
                  : RefreshCw;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => goTo(idx)}
                  className={`group rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                    active
                      ? "border-[#1F7A4D] bg-[#1F7A4D]/12 shadow-[0_0_24px_rgba(31,122,77,0.18)]"
                      : "border-[#253752] bg-[#162338] hover:border-[#1F7A4D]/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                        active
                          ? "bg-[#1F7A4D] text-white"
                          : "bg-[#1F7A4D]/15 text-[#166534] dark:text-[#86EFAC] group-hover:bg-[#1F7A4D] group-hover:text-white"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-bold tabular-nums text-[#9BAAC0]">
                      {step.num}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-[#F5F7FB]">
                    {step.title}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

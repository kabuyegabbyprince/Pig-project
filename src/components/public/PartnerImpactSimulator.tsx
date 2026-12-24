"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, CheckCircle2, Mail, Phone } from "lucide-react";

export default function PartnerImpactSimulator() {
  const [amount, setAmount] = useState<number>(300000);
  const [intent, setIntent] = useState<"DONATE" | "INVEST">("DONATE");

  const costPerPig = 150000;
  const familiesFunded = Math.max(1, Math.floor(amount / costPerPig));
  const pigletsReturned = familiesFunded * 2;
  const totalFamiliesHelped = familiesFunded + pigletsReturned;
  const vetVisitsCovered = familiesFunded * 3;
  const organicManureTons = (familiesFunded * 1.5).toFixed(1);

  return (
    <div className="rounded-2xl border border-[#DDE3DF] dark:border-[#2E3833] bg-white dark:bg-[#1D2421] p-6 sm:p-10 shadow-sm space-y-8">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between border-b border-[#DDE3DF] dark:border-[#2E3833] pb-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-black dark:text-[#86EFAC]">
            <Calculator className="h-4 w-4" />
            <span>Interactive Impact &amp; Contribution Simulator</span>
          </div>
          <h2 className="font-isoko-display mt-1.5 text-2xl font-bold text-black dark:text-white sm:text-3xl">
            See Your Contribution in Action
          </h2>
          <p className="mt-1 text-sm text-black dark:text-[#C4CEC8]">
            Adjust your amount in Rwandan Francs (RWF) below to instantly calculate the rural families equipped and revolving fund multiplier.
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-[#DDE3DF] dark:border-[#2E3833] bg-white dark:bg-[#141917] p-1 shrink-0">
          <button
            type="button"
            onClick={() => setIntent("DONATE")}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
              intent === "DONATE"
                ? "bg-[#1F7A4D] text-white shadow-sm"
                : "text-black dark:text-[#C4CEC8] hover:text-black dark:hover:text-white"
            }`}
          >
            Donate (Default)
          </button>
          <button
            type="button"
            onClick={() => setIntent("INVEST")}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
              intent === "INVEST"
                ? "bg-[#1F7A4D] text-white shadow-sm"
                : "text-black dark:text-[#C4CEC8] hover:text-black dark:hover:text-white"
            }`}
          >
            Invest / Partner
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-center">
        {/* Left Slider & Input */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center justify-between text-sm font-bold text-black dark:text-white mb-2">
              <span>Contribution Amount (RWF)</span>
              <span className="text-xl text-black dark:text-[#86EFAC] tabular-nums font-bold">
                {amount.toLocaleString()} RWF
              </span>
            </div>
            <input
              type="range"
              min="50000"
              max="10000000"
              step="50000"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full accent-[#1F7A4D] cursor-pointer"
            />
            <div className="mt-2.5 flex flex-wrap justify-between gap-2 text-[11px] text-black dark:text-[#C4CEC8]">
              <button type="button" onClick={() => setAmount(150000)} className="hover:underline transition-colors cursor-pointer">150,000 RWF (1 Pig)</button>
              <button type="button" onClick={() => setAmount(600000)} className="hover:underline transition-colors cursor-pointer">600,000 RWF (4 Pigs)</button>
              <button type="button" onClick={() => setAmount(1500000)} className="hover:underline transition-colors cursor-pointer">1.5M RWF (10 Pigs)</button>
              <button type="button" onClick={() => setAmount(5000000)} className="hover:underline transition-colors cursor-pointer">5M RWF (Cell Scale)</button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="isoko-hover-lift rounded-xl border border-[#DDE3DF] dark:border-[#2E3833] bg-white dark:bg-[#141917] p-4 text-center">
              <div className="text-xs text-black dark:text-[#C4CEC8]">Starter Pigs Funded</div>
              <div className="font-isoko-display mt-1 text-3xl font-bold text-black dark:text-white tabular-nums">{familiesFunded}</div>
            </div>
            <div className="isoko-hover-lift rounded-xl border border-[#DDE3DF] dark:border-[#2E3833] bg-white dark:bg-[#141917] p-4 text-center">
              <div className="text-xs text-black dark:text-[#C4CEC8]">Revolving Return Piglets</div>
              <div className="font-isoko-display mt-1 text-3xl font-bold text-black dark:text-[#86EFAC] tabular-nums">{pigletsReturned}</div>
            </div>
          </div>

          <div className="keep-dark rounded-xl border border-[#34403A] bg-[#2B3330] p-5 text-white space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#A7F3D0]">
              Total Community Impact Multiplier
            </div>
            <div className="font-isoko-display text-3xl font-bold tabular-nums text-white">
              {totalFamiliesHelped} Households Empowered
            </div>
            <p className="text-xs text-[#E5EAE7]">
              Because every starter pig produces two returned piglets, your {amount.toLocaleString()} RWF investment multiplies through generations of rural Rwandan families.
            </p>
          </div>
        </div>

        {/* Right Detailed Metrics & Leadership Contact Card */}
        <div className="lg:col-span-6 space-y-6 rounded-xl border border-[#DDE3DF] dark:border-[#2E3833] bg-white dark:bg-[#141917] p-6">
          <h3 className="font-isoko-display text-xl font-bold text-black dark:text-white">
            Projected Tangible Benefits
          </h3>
          <ul className="space-y-3 text-sm text-black dark:text-[#C4CEC8]">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1F7A4D] dark:text-[#86EFAC]" />
              <span><strong className="text-black dark:text-white">{familiesFunded} vulnerable rural families</strong> receive vaccinated starter pigs with housing and nutrition setup.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1F7A4D] dark:text-[#86EFAC]" />
              <span><strong className="text-black dark:text-white">{vetVisitsCovered} routine veterinary visits</strong> and clinical health examinations fully covered.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1F7A4D] dark:text-[#86EFAC]" />
              <span><strong className="text-black dark:text-white">{organicManureTons} tons of organic manure</strong> produced to boost cooperative crop yields.</span>
            </li>
          </ul>

          <div className="border-t border-[#DDE3DF] dark:border-[#2E3833] pt-5 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-black dark:text-[#86EFAC]">
              Direct Executive Leadership Contact
            </div>
            <div className="grid gap-2 text-xs text-black dark:text-[#C4CEC8]">
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#1F7A4D] dark:text-[#86EFAC]" />
                <span>Project Manager &amp; CEO Desk: <strong className="text-black dark:text-white">pigprojectfund@gmail.com</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#1F7A4D] dark:text-[#86EFAC]" />
                <span>Direct Office Line: <strong className="text-black dark:text-white">+250 781 219 911</strong></span>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href={`/signup?intent=${intent}&amount=${amount}`}
                className="isoko-hover-glow inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#1F7A4D] px-5 py-3 text-xs sm:text-sm font-semibold text-white hover:bg-[#17603B] transition-all shadow-sm"
              >
                <span>{intent === "INVEST" ? "Register as Partner / Investor" : "Proceed with Donation"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/signup?mode=signin"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#C7D4CC] dark:border-[#34403A] bg-white dark:bg-[#1D2421] px-4 py-3 text-xs sm:text-sm font-semibold text-black dark:text-white hover:border-[#1F7A4D] transition-colors whitespace-nowrap"
              >
                <span>Partner Sign In</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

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
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-10 shadow-sm space-y-8">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between border-b border-[#E2E8F0] pb-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B85400]">
            <Calculator className="h-4 w-4" />
            <span>Interactive Impact &amp; Contribution Simulator</span>
          </div>
          <h2 className="mt-1 text-2xl font-bold text-[#101827] sm:text-3xl">
            See Your Contribution in Action
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            Adjust your amount in Rwandan Francs (RWF) below to instantly calculate the rural families equipped and revolving fund multiplier.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-1 shrink-0">
          <button
            type="button"
            onClick={() => setIntent("DONATE")}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              intent === "DONATE"
                ? "bg-[#101827] text-white shadow-xs"
                : "text-[#475569] hover:text-[#101827]"
            }`}
          >
            Donate (Default)
          </button>
          <button
            type="button"
            onClick={() => setIntent("INVEST")}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              intent === "INVEST"
                ? "bg-[#101827] text-white shadow-xs"
                : "text-[#475569] hover:text-[#101827]"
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
            <div className="flex items-center justify-between text-sm font-bold text-[#101827] mb-2">
              <span>Contribution Amount (RWF)</span>
              <span className="text-xl text-[#B85400] tabular-nums font-bold">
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
              className="w-full accent-[#FF8A00] cursor-pointer"
            />
            <div className="mt-2 flex flex-wrap justify-between gap-1 text-[11px] text-[#64748B]">
              <button type="button" onClick={() => setAmount(150000)} className="hover:text-[#101827] cursor-pointer">150,000 RWF (1 Pig)</button>
              <button type="button" onClick={() => setAmount(600000)} className="hover:text-[#101827] cursor-pointer">600,000 RWF (4 Pigs)</button>
              <button type="button" onClick={() => setAmount(1500000)} className="hover:text-[#101827] cursor-pointer">1.5M RWF (10 Pigs)</button>
              <button type="button" onClick={() => setAmount(5000000)} className="hover:text-[#101827] cursor-pointer">5M RWF (Cell Scale)</button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-4 text-center">
              <div className="text-xs text-[#475569]">Starter Pigs Funded</div>
              <div className="mt-1 text-2xl font-bold text-[#101827] tabular-nums">{familiesFunded}</div>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-4 text-center">
              <div className="text-xs text-[#475569]">Revolving Return Piglets</div>
              <div className="mt-1 text-2xl font-bold text-[#B85400] tabular-nums">{pigletsReturned}</div>
            </div>
          </div>

          <div className="rounded-xl border border-[#243047] bg-[#101827] p-5 text-white space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#FF8A00]">
              Total Community Impact Multiplier
            </div>
            <div className="text-3xl font-bold tabular-nums">
              {totalFamiliesHelped} Households Empowered
            </div>
            <p className="text-xs text-[#CBD5E1]">
              Because every starter pig produces two returned piglets, your {amount.toLocaleString()} RWF investment multiplies through generations of rural Rwandan families.
            </p>
          </div>
        </div>

        {/* Right Detailed Metrics & Leadership Contact Card */}
        <div className="lg:col-span-6 space-y-6 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6">
          <h3 className="text-base font-bold text-[#101827]">
            Projected Tangible Benefits
          </h3>
          <ul className="space-y-3 text-sm text-[#475569]">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B85400]" />
              <span><strong>{familiesFunded} vulnerable rural families</strong> receive vaccinated starter pigs with housing and nutrition setup.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B85400]" />
              <span><strong>{vetVisitsCovered} routine veterinary visits</strong> and clinical health examinations fully covered.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B85400]" />
              <span><strong>{organicManureTons} tons of organic manure</strong> produced to boost cooperative crop yields.</span>
            </li>
          </ul>

          <div className="border-t border-[#E2E8F0] pt-5 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#101827]">
              Direct Executive Leadership Contact
            </div>
            <div className="grid gap-2 text-xs text-[#475569]">
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#B85400]" />
                <span>Project Manager &amp; CEO Desk: <strong>pigprojectfund@gmail.com</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#B85400]" />
                <span>Direct Office Line: <strong>+250 781 219 911</strong></span>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href={`/signup?intent=${intent}&amount=${amount}`}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#101827] px-5 py-3 text-xs sm:text-sm font-semibold text-white hover:bg-[#1F2937] transition-colors shadow-xs"
              >
                <span>{intent === "INVEST" ? "Register as Partner / Investor" : "Proceed with Donation"}</span>
                <ArrowRight className="h-4 w-4 text-[#FF8A00]" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

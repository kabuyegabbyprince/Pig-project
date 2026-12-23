import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";

export const dynamic = "force-dynamic";

export default function PublicImpactPage() {
  return (
    <div className="isoko-site min-h-screen bg-[#0B121E] text-[#F5F7FB] antialiased">
      <PublicNavbar activePath="/impact" />

      <main className="relative py-16 sm:py-24 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-96 opacity-60"
          style={{
            background: "radial-gradient(ellipse 70% 100% at 50% 0%, rgba(246,130,17,0.16), transparent 75%)",
          }}
        />
        <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 isoko-page-enter">
          <div className="mb-10">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9BAAC0] hover:text-[#F68211] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Homepage</span>
            </Link>
            <h1 className="font-isoko-display mt-3 text-3xl font-bold tracking-tight text-[#F5F7FB] sm:text-5xl">
              Our <span className="isoko-text-gradient">Impact &amp; Revolving Model</span>
            </h1>
            <p className="mt-3 text-base sm:text-lg text-[#9BAAC0] max-w-3xl">
              Discover how Pig Project Rwanda&apos;s sustainable pass-on revolving fund transforms rural households across Gasabo, Kicukiro, and Nyarugenge districts.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 mb-12">
            <div className="rounded-2xl border border-[#253752] bg-[#101A2B] p-6 shadow-xl">
              <div className="text-[#F68211] font-mono text-xs uppercase tracking-wider mb-2">Step 01</div>
              <h3 className="font-isoko-display text-xl font-bold text-[#F5F7FB] mb-2">Starter Pig Handover</h3>
              <p className="text-sm text-[#9BAAC0]">
                Cooperative families receive healthy, ear-tagged, vaccinated starter pigs with comprehensive veterinary oversight and specialized feed support.
              </p>
            </div>
            <div className="rounded-2xl border border-[#253752] bg-[#101A2B] p-6 shadow-xl">
              <div className="text-[#FFB347] font-mono text-xs uppercase tracking-wider mb-2">Step 02</div>
              <h3 className="font-isoko-display text-xl font-bold text-[#F5F7FB] mb-2">The Pass-On Return</h3>
              <p className="text-sm text-[#9BAAC0]">
                Every starter pig produces two returned piglets, which are carefully recorded, verified by field inspectors, and prepared for the next wave.
              </p>
            </div>
            <div className="rounded-2xl border border-[#253752] bg-[#101A2B] p-6 shadow-xl">
              <div className="text-[#F68211] font-mono text-xs uppercase tracking-wider mb-2">Step 03</div>
              <h3 className="font-isoko-display text-xl font-bold text-[#F5F7FB] mb-2">Multiplying Villages</h3>
              <p className="text-sm text-[#9BAAC0]">
                Returned piglets are passed forward to neighbouring rural families, creating an endless chain of empowerment, organic manure, and household income.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#253752] bg-[#081426] p-8 text-center sm:p-12">
            <h2 className="font-isoko-display text-2xl font-bold text-[#F5F7FB] sm:text-3xl mb-4">
              Want to support a family or join our network?
            </h2>
            <p className="text-sm sm:text-base text-[#9BAAC0] max-w-2xl mx-auto mb-8">
              Explore our livestock store or connect with our executive team in Kigali to partner with our community-led revolving fund.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                href="/donate"
                className="rounded-xl bg-[#F68211] px-6 py-3 text-sm font-bold text-[#0B121E] hover:bg-[#DC6E06] transition-colors"
              >
                Support a Family
              </Link>
              <Link
                href="/contact"
                className="rounded-xl border border-[#253752] bg-[#101A2B] px-6 py-3 text-sm font-semibold text-[#F5F7FB] hover:border-[#F68211] transition-colors"
              >
                Contact Leadership
              </Link>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import PartnerImpactSimulator from "@/components/public/PartnerImpactSimulator";

export const dynamic = "force-dynamic";

export default function DonatePortalPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#101827] antialiased">
      <PublicNavbar activePath="/donate" />

      <main className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="border-b border-[#E2E8F0] pb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#101827]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Homepage</span>
              </Link>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#101827] sm:text-4xl">
                Support &amp; Donate Portal
              </h1>
              <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#475569]">
                Make a direct contribution or explore partnership investment tiers through our interactive impact simulator below.
              </p>
            </div>
            <Link
              href="/partner"
              className="inline-flex items-center gap-2 rounded-xl bg-[#101827] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1F2937]"
            >
              <span>Visit Partner Portal</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#FF8A00]" />
            </Link>
          </div>

          <PartnerImpactSimulator />
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

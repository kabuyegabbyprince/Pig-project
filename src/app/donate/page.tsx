import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import PartnerImpactSimulator from "@/components/public/PartnerImpactSimulator";

export const dynamic = "force-dynamic";

export default function DonatePortalPage() {
  return (
    <div className="isoko-site min-h-screen bg-[#0B121E] text-[#F5F7FB] antialiased">
      <PublicNavbar activePath="/donate" />

      <main className="relative py-12 sm:py-16 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-80 opacity-60"
          style={{
            background: "radial-gradient(ellipse 70% 100% at 50% 0%, rgba(246,130,17,0.16), transparent 75%)",
          }}
        />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12 isoko-page-enter">
          <div className="border-b border-[#253752] pb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9BAAC0] hover:text-[#F68211] transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Homepage</span>
              </Link>
              <h1 className="font-isoko-display mt-3 text-3xl font-bold tracking-tight text-[#F5F7FB] sm:text-5xl">
                Support &amp; <span className="isoko-text-gradient">Donate Portal</span>
              </h1>
              <p className="mt-2.5 max-w-2xl text-sm sm:text-base text-[#9BAAC0]">
                Make a direct contribution or explore partnership investment tiers through our interactive impact simulator below.
              </p>
            </div>
            <Link
              href="/partner"
              className="isoko-hover-glow inline-flex items-center gap-2 rounded-lg bg-[#F68211] px-5 py-2.5 text-xs font-semibold text-[#0B121E] hover:bg-[#DC6E06] transition-all shrink-0"
            >
              <span>Visit Partner Portal</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <PartnerImpactSimulator />
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

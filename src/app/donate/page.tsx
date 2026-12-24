import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import PartnerImpactSimulator from "@/components/public/PartnerImpactSimulator";

export const dynamic = "force-dynamic";

export default function DonatePortalPage() {
  return (
    <div className="isoko-site isoko-page-white min-h-screen flex flex-col bg-white dark:bg-[#141917] text-black dark:text-white antialiased">
      <PublicNavbar activePath="/donate" />

      <main className="relative flex-1 pt-24 pb-12 sm:pt-28 sm:pb-16 overflow-hidden">
        <div
          className="hidden dark:block pointer-events-none absolute inset-x-0 top-0 h-80 opacity-60"
          style={{
            background: "radial-gradient(ellipse 70% 100% at 50% 0%, rgba(34,139,78,0.18), transparent 75%)",
          }}
        />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12 isoko-page-enter">
          <div className="border-b border-[#DDE3DF] dark:border-[#2E3833] pb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-black dark:text-[#9BAAC0] hover:underline transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Homepage</span>
              </Link>
              <h1 className="font-isoko-display mt-3 text-3xl font-bold tracking-tight text-black dark:text-white sm:text-5xl">
                Support &amp; Donate Portal
              </h1>
              <p className="mt-2.5 max-w-2xl text-sm sm:text-base text-black dark:text-[#C4CEC8]">
                Make a direct contribution or explore partnership investment tiers through our interactive impact simulator below.
              </p>
            </div>
            <Link
              href="/partner"
              className="isoko-hover-glow inline-flex items-center gap-2 rounded-lg bg-[#1F7A4D] hover:bg-[#17603B] px-5 py-2.5 text-xs font-semibold text-white transition-all shrink-0"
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

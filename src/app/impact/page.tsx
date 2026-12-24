import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import ImpactPageClient from "@/components/public/ImpactPageClient";
import { getPublicPortalData } from "@/lib/public-portal-data";

export const dynamic = "force-dynamic";

export default async function PublicImpactPage() {
  const data = await getPublicPortalData();

  return (
    <div className="isoko-site isoko-page-white min-h-screen flex flex-col bg-white dark:bg-[#141917] text-black dark:text-white antialiased">
      <PublicNavbar activePath="/impact" />

      <main className="relative flex-1 pt-24 pb-16 sm:pt-28 sm:pb-24 overflow-hidden">
        <div
          className="hidden dark:block pointer-events-none absolute inset-x-0 top-0 h-96 opacity-60"
          style={{
            background: "radial-gradient(ellipse 70% 100% at 50% 0%, rgba(34,139,78,0.18), transparent 75%)",
          }}
        />
        <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 isoko-page-enter">
          <div className="mb-10">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-black dark:text-[#9BAAC0] hover:underline transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Homepage</span>
            </Link>
            <h1 className="font-isoko-display mt-3 text-3xl font-bold tracking-tight text-black dark:text-white sm:text-5xl">
              Our Impact &amp; Revolving Model
            </h1>
            <p className="mt-3 text-base sm:text-lg text-black dark:text-[#C4CEC8] max-w-3xl">
              Discover how Pig Project Rwanda&apos;s sustainable pass-on revolving fund transforms rural households across Gasabo, Kicukiro, and Nyarugenge districts.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 mb-10">
            <div className="rounded-2xl border border-[#DDE3DF] dark:border-[#2E3833] bg-[#F7F9F8] dark:bg-[#1D2421] p-6 shadow-xs">
              <div className="text-black dark:text-[#86EFAC] font-mono text-xs font-semibold uppercase tracking-wider mb-2">Step 01</div>
              <h3 className="font-isoko-display text-xl font-bold text-black dark:text-white mb-2">Starter Pig Handover</h3>
              <p className="text-sm text-black dark:text-[#C4CEC8]">
                Cooperative families receive healthy, ear-tagged, vaccinated starter pigs with comprehensive veterinary oversight and specialized feed support.
              </p>
            </div>
            <div className="rounded-2xl border border-[#DDE3DF] dark:border-[#2E3833] bg-[#F7F9F8] dark:bg-[#1D2421] p-6 shadow-xs">
              <div className="text-black dark:text-[#86EFAC] font-mono text-xs font-semibold uppercase tracking-wider mb-2">Step 02</div>
              <h3 className="font-isoko-display text-xl font-bold text-black dark:text-white mb-2">The Pass-On Return</h3>
              <p className="text-sm text-black dark:text-[#C4CEC8]">
                Every starter pig produces two returned piglets, which are carefully recorded, verified by field inspectors, and prepared for the next wave.
              </p>
            </div>
            <div className="rounded-2xl border border-[#DDE3DF] dark:border-[#2E3833] bg-[#F7F9F8] dark:bg-[#1D2421] p-6 shadow-xs">
              <div className="text-black dark:text-[#86EFAC] font-mono text-xs font-semibold uppercase tracking-wider mb-2">Step 03</div>
              <h3 className="font-isoko-display text-xl font-bold text-black dark:text-white mb-2">Multiplying Villages</h3>
              <p className="text-sm text-black dark:text-[#C4CEC8]">
                Returned piglets are passed forward to neighbouring rural families, creating an endless chain of empowerment, organic manure, and household income.
              </p>
            </div>
          </div>

          <div className="mb-12 border-t border-[#E5EAE7] dark:border-[#2E3833] pt-4">
            <ImpactPageClient
              cooperatives={data.cooperatives}
              projectAreaSummaries={data.projectAreaSummaries}
              totalPigsDistributed={data.totalPigsDistributed}
              returnedPiglets={data.returnedPiglets}
              litterbornCount={data.litterbornCount}
            />
          </div>

          <div className="rounded-2xl border border-[#DDE3DF] dark:border-[#2E3833] bg-[#F7F9F8] dark:bg-[#1D2421] p-8 text-center sm:p-12">
            <h2 className="font-isoko-display text-2xl font-bold text-black dark:text-white sm:text-3xl mb-4">
              Want to support a family or join our network?
            </h2>
            <p className="text-sm sm:text-base text-black dark:text-[#C4CEC8] max-w-2xl mx-auto mb-8">
              Explore our livestock store or connect with our executive team in Kigali to partner with our community-led revolving fund.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                href="/donate"
                className="rounded-xl bg-[#1F7A4D] hover:bg-[#17603B] px-6 py-3 text-sm font-bold text-white transition-colors"
              >
                Support a Family
              </Link>
              <Link
                href="/contact"
                className="rounded-xl border border-[#C7D4CC] dark:border-[#34403A] bg-white dark:bg-[#141917] px-6 py-3 text-sm font-semibold text-black dark:text-white hover:border-[#1F7A4D] transition-colors"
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

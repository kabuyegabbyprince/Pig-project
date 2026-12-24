import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import { getPublicPortalData } from "@/lib/public-portal-data";
import { BeneficiariesStatsView } from "@/components/public/BeneficiariesStatsView";

export const dynamic = "force-dynamic";

export default async function PublicBeneficiariesPage() {
  const data = await getPublicPortalData();

  return (
    <div className="isoko-site isoko-page-white min-h-screen flex flex-col bg-white dark:bg-[#141917] text-black dark:text-white antialiased">
      <PublicNavbar activePath="/beneficiaries" />

      <main className="relative flex-1 pt-24 pb-12 sm:pt-28 sm:pb-16 overflow-hidden">
        <div
          className="hidden dark:block pointer-events-none absolute inset-x-0 top-0 h-80 opacity-60"
          style={{
            background: "radial-gradient(ellipse 70% 100% at 50% 0%, rgba(34,139,78,0.18), transparent 75%)",
          }}
        />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 isoko-page-enter space-y-8">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-black dark:text-[#9BAAC0] hover:underline transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Homepage</span>
            </Link>
          </div>

          <BeneficiariesStatsView
            totalBeneficiaries={data.totalBeneficiaries}
            totalPigsDistributed={data.totalPigsDistributed}
            returnedPiglets={data.returnedPiglets}
            litterbornCount={data.litterbornCount}
            cooperatives={data.cooperatives}
            beneficiaries={data.beneficiaries}
            projectAreaSummaries={data.projectAreaSummaries}
          />
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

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
    <div className="isoko-site min-h-screen bg-[#0B121E] text-[#F5F7FB] antialiased">
      <PublicNavbar activePath="/beneficiaries" />

      <main className="relative py-12 sm:py-16 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-80 opacity-60"
          style={{
            background: "radial-gradient(ellipse 70% 100% at 50% 0%, rgba(246,130,17,0.16), transparent 75%)",
          }}
        />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 isoko-page-enter space-y-8">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9BAAC0] hover:text-[#F68211] transition-colors"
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

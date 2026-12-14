import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import BeneficiariesDirectory from "@/components/public/beneficiaries-directory";
import { getPublicWebsiteData } from "@/components/public/public-data";

export const dynamic = "force-dynamic";

export default async function PublicBeneficiariesPage() {
  const data = await getPublicWebsiteData();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#101827] antialiased">
      <PublicNavbar activePath="/beneficiaries" />

      <main className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col gap-4 border-b border-[#E2E8F0] pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#101827]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Homepage</span>
              </Link>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#101827] sm:text-4xl">
                Families We Have Supported
              </h1>
              <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#475569]">
                Meet the families participating in the revolving pig program across Rwanda.
                Public profiles share community progress while protecting private personal
                details.
              </p>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] px-4 py-3 text-xs shrink-0">
              <div className="text-[#475569]">Total Families Supported</div>
              <div className="mt-0.5 text-xl font-bold tabular-nums text-[#101827]">
                {data.families.length.toLocaleString()}
              </div>
            </div>
          </div>

          <BeneficiariesDirectory families={data.families} />
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

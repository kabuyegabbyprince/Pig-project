import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import { getPublicWebsiteData } from "@/components/public/public-data";
import { SafePublicImage } from "@/components/public/ImageUnavailableCard";

export const dynamic = "force-dynamic";

export default async function PublicCooperativesPage() {
  const data = await getPublicWebsiteData();

  return (
    <div className="isoko-site isoko-page-white min-h-screen flex flex-col bg-white dark:bg-[#141917] text-black dark:text-white antialiased">
      <PublicNavbar activePath="/cooperatives" />

      <main className="flex-1 pt-[64px]">
        <section className="py-10 sm:py-14">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-7">
            <div className="mb-8 flex flex-col gap-4 border-b border-[#DDE3DF] dark:border-[#2E3833] pb-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-black dark:text-[#D1D8D3] hover:underline transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back to Homepage</span>
                </Link>
                <h1 className="font-isoko-display mt-2.5 text-2xl font-bold tracking-tight text-black dark:text-white sm:text-4xl">
                  Our Cooperatives
                </h1>
                <p className="mt-2 max-w-2xl text-sm text-black dark:text-[#D1D8D3]">
                  Cell-level community cooperatives participating in Pig Project Rwanda&apos;s
                  revolving pig fund, veterinary oversight, and rural livelihood support.
                </p>
              </div>
              <div className="border border-[#DDE3DF] dark:border-[#34403A] border-t-2 border-t-[#111814] dark:border-t-[#86EFAC] bg-white dark:bg-[#1D2421] px-5 py-3 text-xs shrink-0">
                <div className="font-semibold text-black dark:text-[#86EFAC]">
                  Active Cooperatives
                </div>
                <div className="font-isoko-display mt-0.5 text-xl font-bold tabular-nums text-black dark:text-white">
                  {data.cooperatives.length}
                </div>
              </div>
            </div>

            {data.cooperatives.length === 0 ? (
              <div className="border border-[#DDE3DF] dark:border-[#34403A] bg-white dark:bg-[#1D2421] p-10 text-center text-sm text-black dark:text-[#D1D8D3]">
                No active cooperatives are published at this time.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {data.cooperatives.map((coop) => (
                  <Link
                    key={coop.id}
                    href={`/cooperatives/${coop.id}`}
                    className="group relative block overflow-hidden border border-[#DDE3DF] dark:border-[#34403A] border-t-2 border-t-[#111814] dark:border-t-[#86EFAC] bg-white dark:bg-[#1D2421] shadow-xs hover:shadow-md transition-all"
                  >
                    <div className="relative aspect-[5/4] w-full overflow-hidden bg-[#ECEFEF] dark:bg-[#252E2A]">
                      <SafePublicImage
                        src={coop.photoUrl}
                        alt={coop.name}
                        loading="lazy"
                        fallbackLabel={coop.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        fallbackClassName="h-full w-full border-0 rounded-none"
                      />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 border-t border-black/10 dark:border-white/10 bg-white/92 dark:bg-[#141917]/90 backdrop-blur-xs px-5 py-3.5">
                        <h2 className="font-isoko-display truncate text-[18px] sm:text-[20px] font-bold tracking-tight text-black dark:text-white leading-snug">
                          {coop.name}
                        </h2>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

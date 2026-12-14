import Link from "next/link";
import { ArrowLeft, ArrowRight, Building2, MapPin } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import { getPublicWebsiteData } from "@/components/public/public-data";

export const dynamic = "force-dynamic";

export default async function PublicCooperativesPage() {
  const data = await getPublicWebsiteData();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#101827] antialiased">
      <PublicNavbar activePath="/cooperatives" />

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
                Our Cooperatives
              </h1>
              <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#475569]">
                Cell-level community cooperatives participating in Pig Project Rwanda&apos;s
                revolving pig fund, veterinary oversight, and rural livelihood support.
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] px-4 py-3 text-xs shrink-0">
              <div className="text-[#475569]">Active Cooperatives</div>
              <div className="mt-0.5 text-xl font-bold tabular-nums text-[#101827]">
                {data.cooperatives.length}
              </div>
            </div>
          </div>

          {data.cooperatives.length === 0 ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-12 text-center text-sm text-[#475569]">
              No active cooperatives are published at this time.
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.cooperatives.map((coop) => (
                <Link
                  key={coop.id}
                  href={`/cooperatives/${coop.id}`}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white transition-all hover:border-[#FF8A00]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F1F5F9]">
                    {coop.photoUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={coop.photoUrl}
                        alt={coop.name}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[#64748B]">
                        <Building2 className="h-8 w-8" />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[#475569]">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#B85400]" />
                      <span className="truncate">
                        {[
                          coop.districtName ? `${coop.districtName} District` : null,
                          coop.sectorName ? `${coop.sectorName} Sector` : null,
                          coop.cellName ? `${coop.cellName} Cell` : null,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    </div>

                    <h2 className="mt-2 text-xl font-bold tracking-tight text-[#101827] group-hover:text-[#B85400]">
                      {coop.name}
                    </h2>

                    <p className="mt-2 line-clamp-2 flex-1 text-sm text-[#475569]">
                      {coop.description}
                    </p>

                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-[#F1F5F9] p-2.5 text-center">
                      <div>
                        <div className="text-sm font-bold text-[#101827] tabular-nums">
                          {coop.familiesCount}
                        </div>
                        <div className="text-[11px] text-[#475569]">Members</div>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-[#101827] tabular-nums">
                          {coop.distributionsCount}
                        </div>
                        <div className="text-[11px] text-[#475569]">Received</div>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-[#101827] tabular-nums">
                          {coop.returnsCount}
                        </div>
                        <div className="text-[11px] text-[#475569]">Returned</div>
                      </div>
                    </div>

                    <div className="mt-4 border-t border-[#E2E8F0] pt-3 flex items-center justify-end text-xs font-semibold text-[#B85400] group-hover:text-[#101827]">
                      <span>View Details</span>
                      <ArrowRight className="ml-1 h-3.5 w-3.5" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

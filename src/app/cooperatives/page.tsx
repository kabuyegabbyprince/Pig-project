import Link from "next/link";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import { getPublicWebsiteData } from "@/components/public/public-data";
import { SafePublicImage } from "@/components/public/ImageUnavailableCard";

export const dynamic = "force-dynamic";

export default async function PublicCooperativesPage() {
  const data = await getPublicWebsiteData();

  return (
    <div className="isoko-site min-h-screen bg-[#0B121E] text-[#F5F7FB] antialiased">
      <PublicNavbar activePath="/cooperatives" />

      <main className="relative py-12 sm:py-16 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-80 opacity-60"
          style={{
            background: "radial-gradient(ellipse 70% 100% at 50% 0%, rgba(246,130,17,0.16), transparent 75%)",
          }}
        />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 isoko-page-enter">
          <div className="mb-10 flex flex-col gap-4 border-b border-[#253752] pb-7 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9BAAC0] hover:text-[#F68211] transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Homepage</span>
              </Link>
              <h1 className="font-isoko-display mt-3 text-3xl font-bold tracking-tight text-[#F5F7FB] sm:text-5xl">
                Our <span className="isoko-text-gradient">Cooperatives</span>
              </h1>
              <p className="mt-2.5 max-w-2xl text-sm sm:text-base text-[#9BAAC0]">
                Cell-level community cooperatives participating in Pig Project Rwanda&apos;s
                revolving pig fund, veterinary oversight, and rural livelihood support.
              </p>
            </div>
            <div className="rounded-xl border border-[#253752] bg-[#081426] px-5 py-3.5 text-xs shrink-0">
              <div className="text-[#FFB347] font-medium">Active Cooperatives</div>
              <div className="font-isoko-display mt-0.5 text-2xl font-bold tabular-nums text-[#F5F7FB]">
                {data.cooperatives.length}
              </div>
            </div>
          </div>

          {data.cooperatives.length === 0 ? (
            <div className="rounded-xl border border-[#253752] bg-[#101A2B] p-12 text-center text-sm text-[#9BAAC0]">
              No active cooperatives are published at this time.
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.cooperatives.map((coop) => (
                <Link
                  key={coop.id}
                  href={`/cooperatives/${coop.id}`}
                  className="isoko-hover-lift group flex flex-col overflow-hidden rounded-xl border border-[#253752] bg-[#101A2B]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#162338]">
                    <SafePublicImage
                      src={coop.photoUrl}
                      alt={coop.name}
                      loading="lazy"
                      fallbackLabel={coop.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101A2B]/80 via-transparent to-transparent" />
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[#9BAAC0]">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#F68211]" />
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

                    <h2 className="font-isoko-display mt-2 text-xl font-bold tracking-tight text-[#F5F7FB] group-hover:text-[#F68211] transition-colors">
                      {coop.name}
                    </h2>

                    <p className="mt-2 line-clamp-2 flex-1 text-sm text-[#9BAAC0]">
                      {coop.description}
                    </p>

                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg border border-[#253752] bg-[#0B121E] p-2.5 text-center">
                      <div>
                        <div className="text-sm font-bold text-[#F5F7FB] tabular-nums">
                          {coop.familiesCount}
                        </div>
                        <div className="text-[11px] text-[#9BAAC0]">Members</div>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-[#FFB347] tabular-nums">
                          {coop.distributionsCount}
                        </div>
                        <div className="text-[11px] text-[#9BAAC0]">Received</div>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-[#F68211] tabular-nums">
                          {coop.returnsCount}
                        </div>
                        <div className="text-[11px] text-[#9BAAC0]">Returned</div>
                      </div>
                    </div>

                    <div className="mt-4 border-t border-[#253752] pt-3 flex items-center justify-end text-xs font-semibold text-[#F68211] group-hover:text-[#FFB347] transition-colors">
                      <span>View Details</span>
                      <ArrowRight className="ml-1 h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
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

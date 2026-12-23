import Link from "next/link";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import RwandaLocationsExplorer from "@/components/public/rwanda-locations-explorer";
import { getPublicWebsiteData } from "@/components/public/public-data";

export const dynamic = "force-dynamic";

export default async function PublicLocationsPage() {
  const data = await getPublicWebsiteData();

  return (
    <div className="isoko-site min-h-screen bg-[#0B121E] text-[#F5F7FB] antialiased">
      <PublicNavbar activePath="/locations" />

      <main className="relative py-12 sm:py-16 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-80 opacity-60"
          style={{
            background: "radial-gradient(ellipse 70% 100% at 50% 0%, rgba(246,130,17,0.16), transparent 75%)",
          }}
        />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 isoko-page-enter">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#253752] pb-7">
            <div>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9BAAC0] hover:text-[#F68211] transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Homepage</span>
              </Link>
              <h1 className="font-isoko-display mt-3 text-3xl font-bold tracking-tight text-[#F5F7FB] sm:text-5xl">
                Where We Work &mdash; <span className="isoko-text-gradient">Locations</span>
              </h1>
              <p className="mt-2.5 max-w-2xl text-sm sm:text-base text-[#9BAAC0]">
                Explore the districts, sectors, cells, and villages where Pig Project Rwanda
                supports rural families and local cooperatives.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-[#253752] bg-[#081426] px-4 py-3">
                <div className="text-[11px] font-medium text-[#FFB347]">Districts</div>
                <div className="font-isoko-display mt-0.5 text-xl font-bold text-[#F5F7FB] tabular-nums">
                  {data.stats.districtsReached}
                </div>
              </div>
              <div className="rounded-xl border border-[#253752] bg-[#081426] px-4 py-3">
                <div className="text-[11px] font-medium text-[#FFB347]">Sectors</div>
                <div className="font-isoko-display mt-0.5 text-xl font-bold text-[#F5F7FB] tabular-nums">
                  {data.stats.sectorsReached}
                </div>
              </div>
              <div className="rounded-xl border border-[#253752] bg-[#081426] px-4 py-3">
                <div className="text-[11px] font-medium text-[#FFB347]">Cells</div>
                <div className="font-isoko-display mt-0.5 text-xl font-bold text-[#F5F7FB] tabular-nums">
                  {data.stats.cellsReached}
                </div>
              </div>
              <div className="rounded-xl border border-[#253752] bg-[#081426] px-4 py-3">
                <div className="text-[11px] font-medium text-[#FFB347]">Villages</div>
                <div className="font-isoko-display mt-0.5 text-xl font-bold text-[#F5F7FB] tabular-nums">
                  {data.stats.villagesReached}
                </div>
              </div>
            </div>
          </div>

          <div className="isoko-dashboard-content rounded-2xl border border-[#253752] bg-[#101A2B] p-3 sm:p-5">
            <RwandaLocationsExplorer
              locations={data.locations}
              cooperatives={data.cooperatives}
              families={data.families}
            />
          </div>

          <div className="mt-16 border-t border-[#253752] pt-12">
            <h2 className="font-isoko-display text-2xl font-bold text-[#F5F7FB] mb-6">
              All Registered Districts ({data.locations.length})
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.locations.map((loc) => (
                <Link
                  key={loc.id}
                  href={`/locations/${loc.slug}`}
                  className="isoko-hover-lift group flex flex-col justify-between rounded-xl border border-[#253752] bg-[#101A2B] p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#FFB347]">
                        <MapPin className="h-3.5 w-3.5 text-[#F68211]" />
                        <span>Rwanda District</span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-[#F68211] group-hover:translate-x-1 transition-transform" />
                    </div>
                    <h3 className="font-isoko-display mt-2 text-xl font-bold text-[#F5F7FB] group-hover:text-[#F68211] transition-colors">
                      {loc.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#9BAAC0]">
                      {loc.sectorCount} Sectors &middot; {loc.cellCount} Cells &middot;{" "}
                      {loc.villageCount} Villages
                    </p>
                  </div>

                  <div className="mt-4 border-t border-[#253752] pt-3 flex items-center justify-between text-xs text-[#9BAAC0] tabular-nums">
                    <span>{loc.beneficiariesCount} Families</span>
                    <span>{loc.cooperativesCount} Cooperatives</span>
                    <span className="text-[#FFB347] font-medium">{loc.distributionsCount} Pigs</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

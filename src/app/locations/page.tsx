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
    <div className="min-h-screen bg-[#F8FAFC] text-[#101827] antialiased">
      <PublicNavbar activePath="/locations" />

      <main className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-6">
            <div>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#101827]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Homepage</span>
              </Link>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#101827] sm:text-4xl">
                Where We Work &mdash; Operational Locations
              </h1>
              <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#475569]">
                Explore the districts, sectors, cells, and villages where Pig Project Rwanda
                supports rural families and local cooperatives.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] px-4 py-3">
                <div className="text-[11px] font-medium text-[#475569]">Districts</div>
                <div className="mt-0.5 text-lg font-bold text-[#101827] tabular-nums">
                  {data.stats.districtsReached}
                </div>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] px-4 py-3">
                <div className="text-[11px] font-medium text-[#475569]">Sectors</div>
                <div className="mt-0.5 text-lg font-bold text-[#101827] tabular-nums">
                  {data.stats.sectorsReached}
                </div>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] px-4 py-3">
                <div className="text-[11px] font-medium text-[#475569]">Cells</div>
                <div className="mt-0.5 text-lg font-bold text-[#101827] tabular-nums">
                  {data.stats.cellsReached}
                </div>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] px-4 py-3">
                <div className="text-[11px] font-medium text-[#475569]">Villages</div>
                <div className="mt-0.5 text-lg font-bold text-[#101827] tabular-nums">
                  {data.stats.villagesReached}
                </div>
              </div>
            </div>
          </div>

          <RwandaLocationsExplorer
            locations={data.locations}
            cooperatives={data.cooperatives}
            families={data.families}
          />

          <div className="mt-16 border-t border-[#E2E8F0] pt-12">
            <h2 className="text-xl font-bold text-[#101827] mb-6">
              All Registered Districts ({data.locations.length})
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.locations.map((loc) => (
                <Link
                  key={loc.id}
                  href={`/locations/${loc.slug}`}
                  className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 transition-all hover:border-[#FF8A00]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B85400]">
                        <MapPin className="h-3.5 w-3.5" />
                        <span>Rwanda District</span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-[#B85400] group-hover:translate-x-0.5 transition-transform" />
                    </div>
                    <h3 className="mt-2 text-lg font-bold text-[#101827] group-hover:text-[#B85400]">
                      {loc.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#475569]">
                      {loc.sectorCount} Sectors &middot; {loc.cellCount} Cells &middot;{" "}
                      {loc.villageCount} Villages
                    </p>
                  </div>

                  <div className="mt-4 border-t border-[#E2E8F0] pt-3 flex items-center justify-between text-xs text-[#475569] tabular-nums">
                    <span>{loc.beneficiariesCount} Families</span>
                    <span>{loc.cooperativesCount} Cooperatives</span>
                    <span>{loc.distributionsCount} Pigs</span>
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

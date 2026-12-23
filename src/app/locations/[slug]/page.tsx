import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  GitBranch,
  ImageIcon,
  MapPin,
  Users,
} from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import { getPublicWebsiteData } from "@/components/public/public-data";
import { SafePublicImage } from "@/components/public/ImageUnavailableCard";

export const dynamic = "force-dynamic";

export default async function LocationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getPublicWebsiteData();
  const location = data.locations.find((l) => l.slug === slug);

  if (!location) {
    notFound();
  }

  const target = location.name.toLowerCase();
  const localCooperatives = data.cooperatives.filter(
    (c) => (c.districtName || "").toLowerCase() === target
  );
  const localFamilies = data.families.filter(
    (f) => (f.districtName || "").toLowerCase() === target
  );
  const relatedLocations = data.locations
    .filter((l) => l.slug !== location.slug)
    .slice(0, 6);

  return (
    <div className="isoko-site isoko-dashboard-content min-h-screen bg-[#0B121E] text-[#F5F7FB] antialiased">
      <PublicNavbar activePath="/locations" />

      <main className="isoko-page-enter py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Header & Breadcrumb */}
          <div className="border-b border-[#253752] pb-8">
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#9BAAC0]">
              <Link href="/" className="hover:text-white transition-colors">
                Home
              </Link>
              <span>/</span>
              <Link href="/locations" className="hover:text-white transition-colors">
                Locations
              </Link>
              <span>/</span>
              <span className="text-white">{location.name}</span>
            </div>

            <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#F68211]">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>District Operations Profile</span>
                </div>
                <h1 className="font-isoko-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {location.name} District
                </h1>
                <p className="mt-2 text-sm sm:text-base text-[#9BAAC0]">
                  Coverage across {location.sectorCount} sectors, {location.cellCount} cells,
                  and {location.villageCount} villages in Rwanda.
                </p>
              </div>

              <Link
                href="/locations"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#253752] bg-[#101A2B] px-4 py-2 text-xs font-semibold text-white hover:border-[#F68211] self-start transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>All Locations</span>
              </Link>
            </div>

            {/* District Stats */}
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="isoko-hover-lift rounded-xl border border-[#253752] bg-[#081426] p-4">
                <div className="text-xs font-medium text-[#9BAAC0]">Families Supported</div>
                <div className="mt-1 text-2xl font-bold tabular-nums text-white">
                  {location.beneficiariesCount.toLocaleString()}
                </div>
              </div>
              <div className="isoko-hover-lift rounded-xl border border-[#253752] bg-[#081426] p-4">
                <div className="text-xs font-medium text-[#9BAAC0]">Local Cooperatives</div>
                <div className="mt-1 text-2xl font-bold tabular-nums text-white">
                  {location.cooperativesCount.toLocaleString()}
                </div>
              </div>
              <div className="isoko-hover-lift rounded-xl border border-[#253752] bg-[#081426] p-4">
                <div className="text-xs font-medium text-[#9BAAC0]">Pigs Distributed</div>
                <div className="mt-1 text-2xl font-bold tabular-nums text-[#FFB347]">
                  {location.distributionsCount.toLocaleString()}
                </div>
              </div>
              <div className="isoko-hover-lift rounded-xl border border-[#253752] bg-[#081426] p-4">
                <div className="text-xs font-medium text-[#9BAAC0]">Pigs Returned</div>
                <div className="mt-1 text-2xl font-bold tabular-nums text-[#F68211]">
                  {location.returnsCount.toLocaleString()}
                </div>
              </div>
            </div>
          </div>

          {/* Administrative Geography: Sectors -> Cells -> Villages */}
          <section>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B85400] mb-4">
              <GitBranch className="h-4 w-4" />
              <span>Sectors, Cells &amp; Villages in {location.name}</span>
            </div>

            {location.sectors.length === 0 ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-6 text-sm text-[#475569]">
                Sector and village sub-divisions for {location.name} are linked directly on
                beneficiary profiles below.
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {location.sectors.map((sec) => (
                  <div
                    key={sec.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-5"
                  >
                    <h2 className="text-lg font-bold text-[#101827]">{sec.name} Sector</h2>
                    <p className="text-xs text-[#475569] mt-0.5">
                      {sec.cells.length} {sec.cells.length === 1 ? "Cell" : "Cells"}
                    </p>

                    {sec.cells.length > 0 && (
                      <div className="mt-4 space-y-2.5">
                        {sec.cells.map((cell) => (
                          <div
                            key={cell.id}
                            className="rounded-lg border border-[#E2E8F0] bg-white p-3.5"
                          >
                            <div className="text-xs font-semibold text-[#B85400]">
                              {cell.name} Cell
                            </div>
                            {cell.villages.length > 0 ? (
                              <p className="mt-1 text-xs text-[#475569]">
                                Villages: {cell.villages.map((v) => v.name).join(", ")}
                              </p>
                            ) : (
                              <p className="mt-1 text-xs text-[#64748B]">
                                Community livestock operations active
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Local Cooperatives & Families */}
          <div className="grid gap-8 lg:grid-cols-2">
            <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E2E8F0]">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-[#B85400]" />
                  <h2 className="text-lg font-bold text-[#101827]">
                    Cooperatives in {location.name} ({localCooperatives.length})
                  </h2>
                </div>
                <Link
                  href="/cooperatives"
                  className="text-xs font-semibold text-[#B85400] hover:underline"
                >
                  View all
                </Link>
              </div>

              {localCooperatives.length === 0 ? (
                <p className="mt-4 text-sm text-[#475569]">
                  No cooperatives are registered directly under {location.name} yet.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-[#E2E8F0]">
                  {localCooperatives.map((coop) => (
                    <Link
                      key={coop.id}
                      href={`/cooperatives/${coop.id}`}
                      className="flex items-center justify-between gap-3 py-3.5 hover:bg-[#F8FAFC] rounded-lg px-2 transition-colors"
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#101827]">
                          {coop.name}
                        </div>
                        <div className="text-xs text-[#475569]">
                          {coop.cellName} Cell &middot; {coop.familiesCount} members
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-[#B85400]" />
                    </Link>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E2E8F0]">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#B85400]" />
                  <h2 className="text-lg font-bold text-[#101827]">
                    Supported Families ({localFamilies.length})
                  </h2>
                </div>
                <Link
                  href="/beneficiaries"
                  className="text-xs font-semibold text-[#B85400] hover:underline"
                >
                  View all
                </Link>
              </div>

              {localFamilies.length === 0 ? (
                <p className="mt-4 text-sm text-[#475569]">
                  No public beneficiary statistics are currently linked to {location.name}.
                </p>
              ) : (
                <div className="mt-4 space-y-4">
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                      <div className="text-xl font-bold text-[#101827] tabular-nums">
                        {localFamilies.length}
                      </div>
                      <div className="text-[11px] text-[#475569]">Enrolled</div>
                    </div>
                    <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                      <div className="text-xl font-bold text-[#B85400] tabular-nums">
                        {localFamilies.reduce((s, f) => s + f.distributionsCount, 0)}
                      </div>
                      <div className="text-[11px] text-[#475569]">Pigs Placed</div>
                    </div>
                    <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                      <div className="text-xl font-bold text-[#101827] tabular-nums">
                        {localFamilies.reduce((s, f) => s + f.returnsCount, 0)}
                      </div>
                      <div className="text-[11px] text-[#475569]">Returned</div>
                    </div>
                  </div>
                  <p className="text-xs text-[#475569]">
                    Personal beneficiary names are kept private; view the{" "}
                    <Link href="/beneficiaries" className="font-semibold text-[#B85400] hover:underline">
                      Beneficiaries Statistics
                    </Link>{" "}
                    page for full visual breakdowns.
                  </p>
                </div>
              )}
            </section>
          </div>

          {/* Location Photos */}
          {location.photos.length > 0 && (
            <section>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B85400] mb-4">
                <ImageIcon className="h-4 w-4" />
                <span>Photographs From {location.name}</span>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {location.photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white"
                  >
                    <div className="aspect-[4/3] bg-[#F1F5F9]">
                      <SafePublicImage
                        src={photo.imageUrl}
                        alt={photo.title}
                        fallbackLabel={photo.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <div className="text-xs text-[#475569]">
                        {photo.location || location.name}
                      </div>
                      <div className="mt-1 text-sm font-semibold text-[#101827]">
                        {photo.title}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Other Districts */}
          {relatedLocations.length > 0 && (
            <section className="border-t border-[#E2E8F0] pt-10">
              <h2 className="text-base font-bold text-[#101827] mb-4">
                Explore Other Program Districts
              </h2>
              <div className="flex flex-wrap gap-2">
                {relatedLocations.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/locations/${rel.slug}`}
                    className="rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] px-3.5 py-2 text-xs font-semibold text-[#101827] hover:border-[#FF8A00] hover:bg-[#FFF4E5] transition-colors"
                  >
                    {rel.name} ({rel.beneficiariesCount} families)
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

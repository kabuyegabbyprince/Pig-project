import Link from "next/link";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import { getPublicWebsiteData } from "@/components/public/public-data";

export const dynamic = "force-dynamic";

export default async function PublicImpactPage() {
  const data = await getPublicWebsiteData();
  const s = data.stats;

  const returnRatio =
    s.totalPigsDistributed > 0
      ? Math.min(100, Math.round((s.totalPigsReturned / s.totalPigsDistributed) * 100))
      : 0;

  const communitiesReached = s.sectorsReached + s.cellsReached + s.villagesReached;
  const topDistricts = data.locations.slice(0, 8);
  const maxBeneficiariesInDistrict = Math.max(
    1,
    ...topDistricts.map((d) => d.beneficiariesCount)
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#101827] antialiased">
      <PublicNavbar activePath="/impact" />

      <main className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="border-b border-[#E2E8F0] pb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#101827]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Homepage</span>
            </Link>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#101827] sm:text-4xl">
              Our Impact &amp; Transparency Report
            </h1>
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#475569]">
              Live operational figures compiled directly from verified Pig Project Rwanda
              records across all participating districts, sectors, and cooperatives.
            </p>
          </div>

          {/* Primary Metrics */}
          <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { label: "Total Families Supported", value: s.totalFamilies },
              { label: "Active Beneficiaries", value: s.activeBeneficiariesCount },
              { label: "Communities Reached", value: communitiesReached },
              { label: "Cooperatives Supported", value: s.totalCooperatives },
              { label: "Total Pigs Distributed", value: s.totalPigsDistributed },
              { label: "Total Pigs Returned", value: s.totalPigsReturned },
              { label: "Districts Reached", value: s.districtsReached },
              { label: "Sectors Reached", value: s.sectorsReached },
              { label: "Piglets Born", value: s.pigletsBorn },
              {
                label: "Vet & Field Interventions",
                value: s.vetActivitiesCount + s.fieldVisitsCount,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-5"
              >
                <div className="text-xs font-medium text-[#475569]">{item.label}</div>
                <div className="mt-2 text-3xl font-bold tracking-tight text-[#101827] tabular-nums">
                  {item.value.toLocaleString()}
                </div>
              </div>
            ))}
          </section>

          {/* Visual Revolving Momentum + Geographic Reach */}
          <div className="grid gap-8 lg:grid-cols-2">
            <section className="rounded-xl border border-[#243047] bg-[#101827] p-7 text-white">
              <h2 className="text-lg font-bold">Revolving Fund Progress</h2>
              <p className="mt-1 text-xs text-[#CBD5E1]">
                Comparison of total pigs allocated to households versus weaned piglets returned to
                launch new families.
              </p>

              <div className="mt-6 space-y-5">
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-[#CBD5E1]">Pigs Distributed</span>
                    <span className="font-bold tabular-nums">
                      {s.totalPigsDistributed.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-[#0B111D]">
                    <div className="h-full w-full rounded-full bg-[#CBD5E1]" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-[#CBD5E1]">Pigs Returned ({returnRatio}%)</span>
                    <span className="font-bold tabular-nums text-[#FF8A00]">
                      {s.totalPigsReturned.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-[#0B111D]">
                    <div
                      className="h-full rounded-full bg-[#FF8A00]"
                      style={{ width: `${returnRatio}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-3 border-t border-[#243047] text-xs">
                  <div>
                    <div className="text-[#CBD5E1]">Completed Cycles</div>
                    <div className="mt-1 text-lg font-bold tabular-nums text-white">
                      {s.completedCyclesCount.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#CBD5E1]">Active Tracked Herd</div>
                    <div className="mt-1 text-lg font-bold tabular-nums text-white">
                      {s.totalActiveHerd.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-[#E2E8F0] bg-white p-7">
              <div className="flex items-center justify-between gap-2 mb-5">
                <div>
                  <h2 className="text-lg font-bold text-[#101827]">
                    District Reach Breakdown
                  </h2>
                  <p className="text-xs text-[#475569]">
                    Families supported per operational district
                  </p>
                </div>
                <Link
                  href="/locations"
                  className="text-xs font-semibold text-[#B85400] hover:underline"
                >
                  Interactive Map &rarr;
                </Link>
              </div>

              {topDistricts.length === 0 ? (
                <p className="text-sm text-[#475569]">
                  District distribution data is not yet available.
                </p>
              ) : (
                <div className="space-y-3.5">
                  {topDistricts.map((dist) => {
                    const widthPct = Math.max(
                      6,
                      Math.round((dist.beneficiariesCount / maxBeneficiariesInDistrict) * 100)
                    );
                    return (
                      <Link
                        key={dist.id}
                        href={`/locations/${dist.slug}`}
                        className="block group"
                      >
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#101827] group-hover:text-[#B85400]">
                            <MapPin className="h-3 w-3 text-[#B85400]" />
                            <span>{dist.name}</span>
                          </span>
                          <span className="tabular-nums text-[#475569]">
                            {dist.beneficiariesCount} families &middot; {dist.cooperativesCount}{" "}
                            coops
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                          <div
                            className="h-full rounded-full bg-[#FF8A00] transition-all"
                            style={{
                              width: `${dist.beneficiariesCount === 0 ? 0 : widthPct}%`,
                            }}
                          />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          <section className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#101827]">
                Help Expand This Revolving Impact
              </h2>
              <p className="mt-1 text-sm text-[#475569]">
                Every starter pig added to the fund reaches multiple rural families over time.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/donate"
                className="inline-flex items-center gap-2 rounded-lg bg-[#101827] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1F2937]"
              >
                <span>Support Our Mission</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#FF8A00]" />
              </Link>
              <Link
                href="/partner"
                className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-5 py-2.5 text-xs font-semibold text-[#101827] hover:border-[#FF8A00]"
              >
                <span>Become a Partner</span>
              </Link>
            </div>
          </section>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

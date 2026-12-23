import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import { getPublicWebsiteData } from "@/components/public/public-data";
import { SafePublicImage } from "@/components/public/ImageUnavailableCard";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function BeneficiaryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getPublicWebsiteData();
  const family = data.families.find((f) => f.id === id);

  if (!family) {
    notFound();
  }

  // Query ONLY privacy-safe program milestones (never nationalId, phone, GPS, or internal notes)
  const [distributions, returns, litters] = await Promise.all([
    prisma.pigDistribution
      .findMany({
        where: { beneficiaryId: family.id },
        orderBy: { distributionDate: "asc" },
        select: {
          id: true,
          distributionDate: true,
          programCycle: true,
          pig: { select: { tagNumber: true, breed: true, sex: true } },
        },
      })
      .catch(() => []),
    prisma.pigReturn
      .findMany({
        where: { beneficiaryId: family.id },
        orderBy: { returnDate: "asc" },
        select: {
          id: true,
          returnDate: true,
          quantity: true,
          condition: true,
          veterinaryVerified: true,
        },
      })
      .catch(() => []),
    prisma.litter
      .findMany({
        where: { motherPig: { currentBeneficiaryId: family.id } },
        orderBy: { actualBirthDate: "asc" },
        select: {
          id: true,
          actualBirthDate: true,
          numberBorn: true,
          numberAlive: true,
        },
      })
      .catch(() => []),
  ]);

  const joinedLabel = new Date(family.joinedDate).toLocaleDateString("en-GB", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const relatedPhotos = data.galleryPhotos
    .filter((p) => {
      const hay = `${p.title} ${p.description || ""} ${p.location || ""}`.toLowerCase();
      return (
        hay.includes(family.referenceCode.toLowerCase()) ||
        (family.districtName ? hay.includes(family.districtName.toLowerCase()) : false) ||
        (family.sectorName ? hay.includes(family.sectorName.toLowerCase()) : false)
      );
    })
    .slice(0, 6);

  return (
    <div className="isoko-site isoko-dashboard-content min-h-screen bg-[#0B121E] text-[#F5F7FB] antialiased">
      <PublicNavbar activePath="/beneficiaries" />

      <main className="isoko-page-enter py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Breadcrumb & Header */}
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#9BAAC0]">
              <Link href="/" className="hover:text-white transition-colors">
                Home
              </Link>
              <span>/</span>
              <Link href="/beneficiaries" className="hover:text-white transition-colors">
                Beneficiaries
              </Link>
              <span>/</span>
              <span className="text-white">Household {family.referenceCode}</span>
            </div>

            <div className="mt-6 grid gap-8 lg:grid-cols-12 items-start">
              <div className="lg:col-span-7 space-y-5">
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F68211]">
                  {family.statusLabel} &middot; Ref {family.referenceCode}
                </div>

                <h1 className="font-isoko-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Household {family.referenceCode}
                </h1>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#9BAAC0]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-[#F68211]" />
                    <span>{family.locationLabel}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-[#FFB347]" />
                    <span>Joined {joinedLabel}</span>
                  </span>
                  {family.cooperativeName && (
                    <span className="inline-flex items-center gap-1.5">
                      <Building2 className="h-4 w-4 text-[#F68211]" />
                      {family.cooperativeId ? (
                        <Link
                          href={`/cooperatives/${family.cooperativeId}`}
                          className="font-semibold text-[#FFB347] hover:underline"
                        >
                          {family.cooperativeName}
                        </Link>
                      ) : (
                        <span>{family.cooperativeName}</span>
                      )}
                    </span>
                  )}
                </div>

                <div className="rounded-xl border border-[#253752] bg-[#101A2B] p-5">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[#FFB347]">
                    Family Story &amp; Participation
                  </h2>
                  <p className="mt-2 text-base leading-relaxed text-[#DCE4F0]">
                    {family.storyExcerpt}
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/beneficiaries"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#253752] bg-[#101A2B] px-4 py-2 text-xs font-semibold text-white hover:border-[#F68211] transition-colors"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>All Families</span>
                  </Link>
                  {family.districtSlug && (
                    <Link
                      href={`/locations/${family.districtSlug}`}
                      className="isoko-hover-glow inline-flex items-center gap-1.5 rounded-lg bg-[#F68211] px-4 py-2 text-xs font-semibold text-[#0B121E] hover:bg-[#DC6E06] transition-colors"
                    >
                      <MapPin className="h-3.5 w-3.5 text-[#0B121E]" />
                      <span>Explore {family.districtName}</span>
                    </Link>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 overflow-hidden rounded-xl border border-[#253752] bg-[#101A2B]">
                <div className="aspect-[4/3] w-full">
                  <SafePublicImage
                    src={family.photoUrl}
                    alt={`Household ${family.referenceCode}`}
                    fallbackLabel={`Household ${family.referenceCode}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Livestock & Revolving Stats */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-5">
              <div className="text-xs font-medium text-[#475569]">Pigs Distributed</div>
              <div className="mt-1 text-2xl font-bold tabular-nums text-[#101827]">
                {family.distributionsCount.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-5">
              <div className="text-xs font-medium text-[#475569]">Offspring Recorded</div>
              <div className="mt-1 text-2xl font-bold tabular-nums text-[#101827]">
                {family.pigletsBornCount.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-5">
              <div className="text-xs font-medium text-[#475569]">Revolving Pigs Returned</div>
              <div className="mt-1 text-2xl font-bold tabular-nums text-[#101827]">
                {family.returnsCount.toLocaleString()}
              </div>
            </div>
          </section>

          {/* Program History */}
          <div className="grid gap-8 lg:grid-cols-3">
            <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
              <h2 className="text-base font-bold text-[#101827] pb-3 border-b border-[#E2E8F0]">
                Support &amp; Distribution History
              </h2>
              {distributions.length === 0 ? (
                <p className="mt-4 text-xs text-[#475569]">
                  Household enrolled in program; starter pig handover scheduled or tracked at cooperative level.
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {distributions.map((dist, idx) => (
                    <li
                      key={dist.id}
                      className="rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-3 text-xs"
                    >
                      <div className="font-semibold text-[#101827]">
                        {dist.programCycle || `Allocation #${idx + 1}`}
                        {dist.pig?.breed ? ` · ${dist.pig.breed}` : ""}
                      </div>
                      <div className="mt-1 text-[#475569]">
                        {new Date(dist.distributionDate).toLocaleDateString("en-GB", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                        {dist.pig?.tagNumber ? ` · Tag ${dist.pig.tagNumber}` : ""}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
              <h2 className="text-base font-bold text-[#101827] pb-3 border-b border-[#E2E8F0]">
                Breeding &amp; Litters Recorded
              </h2>
              {litters.length === 0 ? (
                <p className="mt-4 text-xs text-[#475569]">
                  No litters logged on this public profile yet.
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {litters.map((lit, idx) => (
                    <li
                      key={lit.id}
                      className="rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-3 text-xs"
                    >
                      <div className="font-semibold text-[#101827]">
                        Litter #{idx + 1} &middot; {lit.numberBorn} born (
                        {lit.numberAlive} alive)
                      </div>
                      <div className="mt-1 text-[#475569]">
                        {new Date(lit.actualBirthDate).toLocaleDateString("en-GB", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
              <h2 className="text-base font-bold text-[#101827] pb-3 border-b border-[#E2E8F0]">
                Revolving Pass-On Progress
              </h2>
              {returns.length === 0 ? (
                <p className="mt-4 text-xs text-[#475569]">
                  Pass-on piglet returns will be documented here once completed.
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {returns.map((ret) => (
                    <li
                      key={ret.id}
                      className="flex items-start gap-2 rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-3 text-xs"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B85400]" />
                      <div>
                        <div className="font-semibold text-[#101827]">
                          {ret.quantity} {ret.quantity === 1 ? "piglet" : "piglets"} returned
                        </div>
                        <div className="mt-0.5 text-[#475569]">
                          {new Date(ret.returnDate).toLocaleDateString("en-GB", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Related Area Photographs */}
          {relatedPhotos.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-[#101827] mb-4">
                Community Field Photographs
              </h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {relatedPhotos.map((photo) => (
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
                        {photo.location || family.districtName || "Rwanda"}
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

          <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] px-4 py-3 text-xs text-[#475569]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#B85400]" />
            <span>
              In accordance with beneficiary privacy safeguards, personal identity numbers,
              private phone numbers, and exact household coordinates are never exposed publicly.
            </span>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

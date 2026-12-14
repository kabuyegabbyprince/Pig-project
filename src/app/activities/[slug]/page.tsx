import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import { getPublicWebsiteData } from "@/components/public/public-data";

export const dynamic = "force-dynamic";

export default async function ActivityDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getPublicWebsiteData();
  const activity = data.activities.find((a) => a.slug === slug);

  if (!activity) {
    notFound();
  }

  const otherActivities = data.activities.filter((a) => a.slug !== activity.slug);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#101827] antialiased">
      <PublicNavbar activePath="/activities" />

      <main className="py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#475569]">
              <Link href="/" className="hover:text-[#101827]">
                Home
              </Link>
              <span>/</span>
              <Link href="/activities" className="hover:text-[#101827]">
                Activities
              </Link>
              <span>/</span>
              <span className="text-[#101827]">{activity.title}</span>
            </div>

            <div className="mt-6 grid gap-8 lg:grid-cols-12 items-start">
              <div className="lg:col-span-7 space-y-5">
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B85400]">
                  Core Program Activity
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-[#101827] sm:text-4xl">
                  {activity.title}
                </h1>
                <p className="text-base leading-relaxed text-[#475569]">
                  {activity.fullDescription}
                </p>

                <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-5">
                  <div className="text-xs font-medium text-[#475569]">
                    Verified Live Metric &mdash; {activity.metricLabel}
                  </div>
                  <div className="mt-1 text-3xl font-bold tabular-nums text-[#101827]">
                    {activity.metricValue.toLocaleString()}
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-[#B85400]">
                    Key Field Practices
                  </h2>
                  <ul className="space-y-2.5">
                    {activity.highlights.map((hl) => (
                      <li key={hl} className="flex items-start gap-2.5 text-sm text-[#475569]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B85400]" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    href="/activities"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#101827] hover:border-[#FF8A00]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>All Activities</span>
                  </Link>
                  <Link
                    href="/donate"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#101827] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F2937]"
                  >
                    <span>Support This Work</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#FF8A00]" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F1F5F9]">
                <div className="aspect-[4/3] w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activity.photoUrl}
                    alt={activity.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          {activity.galleryPhotos.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-[#101827] mb-4">
                Related Field Photographs
              </h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {activity.galleryPhotos.slice(0, 6).map((photo) => (
                  <div
                    key={photo.id}
                    className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white"
                  >
                    <div className="aspect-[4/3] bg-[#F1F5F9]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.imageUrl}
                        alt={photo.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <div className="text-xs text-[#475569]">
                        {photo.location || "Rwanda Field Operations"}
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

          <section className="border-t border-[#E2E8F0] pt-10">
            <h2 className="text-base font-bold text-[#101827] mb-4">
              Explore Other Activities
            </h2>
            <div className="flex flex-wrap gap-2">
              {otherActivities.map((other) => (
                <Link
                  key={other.slug}
                  href={`/activities/${other.slug}`}
                  className="rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] px-3.5 py-2 text-xs font-semibold text-[#101827] hover:border-[#FF8A00] hover:bg-[#FFF4E5] transition-colors"
                >
                  {other.title}
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import { getPublicWebsiteData } from "@/components/public/public-data";
import { SafePublicImage } from "@/components/public/ImageUnavailableCard";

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
    <div className="isoko-site min-h-screen bg-[#0B121E] text-[#F5F7FB] antialiased">
      <PublicNavbar activePath="/activities" />

      <main className="py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12 isoko-page-enter">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#9BAAC0]">
              <Link href="/" className="hover:text-[#F68211] transition-colors">
                Home
              </Link>
              <span>/</span>
              <Link href="/activities" className="hover:text-[#F68211] transition-colors">
                Activities
              </Link>
              <span>/</span>
              <span className="text-[#F5F7FB]">{activity.title}</span>
            </div>

            <div className="mt-6 grid gap-8 lg:grid-cols-12 items-start">
              <div className="lg:col-span-7 space-y-5">
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FFB347]">
                  Core Program Activity
                </div>
                <h1 className="font-isoko-display text-3xl font-bold tracking-tight text-[#F5F7FB] sm:text-5xl">
                  {activity.title}
                </h1>
                <p className="text-base leading-relaxed text-[#9BAAC0]">
                  {activity.fullDescription}
                </p>

                <div className="rounded-xl border border-[#253752] bg-[#081426] p-5">
                  <div className="text-xs font-medium text-[#FFB347]">
                    Verified Live Metric &mdash; {activity.metricLabel}
                  </div>
                  <div className="font-isoko-display mt-1 text-3xl font-bold tabular-nums text-[#F5F7FB]">
                    {activity.metricValue.toLocaleString()}
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-[#FFB347]">
                    Key Field Practices
                  </h2>
                  <ul className="space-y-2.5">
                    {activity.highlights.map((hl) => (
                      <li key={hl} className="flex items-start gap-2.5 text-sm text-[#CFD9E8]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F68211]" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    href="/activities"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#253752] bg-[#101A2B] px-4 py-2 text-xs font-semibold text-[#F5F7FB] hover:border-[#F68211] transition-colors"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>All Activities</span>
                  </Link>
                  <Link
                    href="/donate"
                    className="isoko-hover-glow inline-flex items-center gap-1.5 rounded-lg bg-[#F68211] px-4 py-2 text-xs font-semibold text-[#0B121E] hover:bg-[#DC6E06] transition-all"
                  >
                    <span>Support This Work</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 overflow-hidden rounded-xl border border-[#253752] bg-[#101A2B]">
                <div className="aspect-[4/3] w-full">
                  <SafePublicImage
                    src={activity.photoUrl}
                    alt={activity.title}
                    fallbackLabel={activity.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          {activity.galleryPhotos.length > 0 && (
            <section>
              <h2 className="font-isoko-display text-2xl font-bold text-[#F5F7FB] mb-4">
                Related Field Photographs
              </h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {activity.galleryPhotos.slice(0, 6).map((photo) => (
                  <div
                    key={photo.id}
                    className="isoko-hover-lift overflow-hidden rounded-xl border border-[#253752] bg-[#101A2B]"
                  >
                    <div className="aspect-[4/3] bg-[#162338]">
                      <SafePublicImage
                        src={photo.imageUrl}
                        alt={photo.title}
                        fallbackLabel={photo.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <div className="text-xs text-[#FFB347]">
                        {photo.location || "Rwanda Field Operations"}
                      </div>
                      <div className="mt-1 text-sm font-semibold text-[#F5F7FB]">
                        {photo.title}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="border-t border-[#253752] pt-10">
            <h2 className="font-isoko-display text-xl font-bold text-[#F5F7FB] mb-4">
              Explore Other Activities
            </h2>
            <div className="flex flex-wrap gap-2">
              {otherActivities.map((other) => (
                <Link
                  key={other.slug}
                  href={`/activities/${other.slug}`}
                  className="rounded-lg border border-[#253752] bg-[#101A2B] px-3.5 py-2 text-xs font-semibold text-[#F5F7FB] hover:border-[#F68211] hover:bg-[#F68211]/12 transition-colors"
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

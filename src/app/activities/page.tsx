import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import { getPublicWebsiteData } from "@/components/public/public-data";
import { SafePublicImage } from "@/components/public/ImageUnavailableCard";

export const dynamic = "force-dynamic";

export default async function PublicActivitiesPage() {
  const data = await getPublicWebsiteData();

  return (
    <div className="isoko-site min-h-screen bg-[#0B121E] text-[#F5F7FB] antialiased">
      <PublicNavbar activePath="/activities" />

      <main className="relative py-12 sm:py-16 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-80 opacity-60"
          style={{
            background: "radial-gradient(ellipse 70% 100% at 50% 0%, rgba(246,130,17,0.16), transparent 75%)",
          }}
        />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 isoko-page-enter">
          <div className="mb-10 border-b border-[#253752] pb-7">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9BAAC0] hover:text-[#F68211] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Homepage</span>
            </Link>
            <h1 className="font-isoko-display mt-3 text-3xl font-bold tracking-tight text-[#F5F7FB] sm:text-5xl">
              Our Activities &mdash; <span className="isoko-text-gradient">What We Do</span>
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm sm:text-base text-[#9BAAC0]">
              Explore every field activity powering Pig Project Rwanda&apos;s community
              revolving livestock model.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.activities.map((activity) => (
              <Link
                key={activity.slug}
                href={`/activities/${activity.slug}`}
                className="isoko-hover-lift group flex flex-col overflow-hidden rounded-xl border border-[#253752] bg-[#101A2B]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#162338]">
                  <SafePublicImage
                    src={activity.photoUrl}
                    alt={activity.title}
                    loading="lazy"
                    fallbackLabel={activity.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101A2B]/80 via-transparent to-transparent" />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="text-xs font-semibold text-[#FFB347] tabular-nums">
                    {activity.metricValue.toLocaleString()} {activity.metricLabel}
                  </div>
                  <h2 className="font-isoko-display mt-1.5 text-xl font-bold tracking-tight text-[#F5F7FB] group-hover:text-[#F68211] transition-colors">
                    {activity.title}
                  </h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#9BAAC0]">
                    {activity.shortDescription}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#F68211] group-hover:text-[#FFB347] transition-colors">
                    <span>View Activity Details</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

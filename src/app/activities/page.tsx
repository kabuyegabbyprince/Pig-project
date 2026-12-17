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
    <div className="min-h-screen bg-[#F8FAFC] text-[#101827] antialiased">
      <PublicNavbar activePath="/activities" />

      <main className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 border-b border-[#E2E8F0] pb-6">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#101827]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Homepage</span>
            </Link>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#101827] sm:text-4xl">
              Our Activities &mdash; What We Do
            </h1>
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#475569]">
              Explore every field activity powering Pig Project Rwanda&apos;s community
              revolving livestock model.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.activities.map((activity) => (
              <Link
                key={activity.slug}
                href={`/activities/${activity.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white transition-all hover:border-[#FF8A00]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F1F5F9]">
                  <SafePublicImage
                    src={activity.photoUrl}
                    alt={activity.title}
                    loading="lazy"
                    fallbackLabel={activity.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="text-xs font-semibold text-[#B85400] tabular-nums">
                    {activity.metricValue.toLocaleString()} {activity.metricLabel}
                  </div>
                  <h2 className="mt-1.5 text-xl font-bold tracking-tight text-[#101827] group-hover:text-[#B85400]">
                    {activity.title}
                  </h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#475569]">
                    {activity.shortDescription}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#B85400] group-hover:text-[#101827]">
                    <span>View Activity Details</span>
                    <ArrowRight className="h-3.5 w-3.5" />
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

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import { getPublicWebsiteData } from "@/components/public/public-data";
import { SafePublicImage } from "@/components/public/ImageUnavailableCard";

export const dynamic = "force-dynamic";

export default async function PublicStoriesPage() {
  const data = await getPublicWebsiteData();
  const familyTestimonies = data.families.filter((f) => f.hasTestimony);

  return (
    <div className="isoko-site min-h-screen bg-[#0B121E] text-[#F5F7FB] antialiased">
      <PublicNavbar activePath="/stories" />

      <main className="relative py-12 sm:py-16 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-80 opacity-60"
          style={{
            background: "radial-gradient(ellipse 70% 100% at 50% 0%, rgba(246,130,17,0.16), transparent 75%)",
          }}
        />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12 isoko-page-enter">
          <div className="border-b border-[#253752] pb-7">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9BAAC0] hover:text-[#F68211] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Homepage</span>
            </Link>
            <h1 className="font-isoko-display mt-3 text-3xl font-bold tracking-tight text-[#F5F7FB] sm:text-5xl">
              Stories &amp; <span className="isoko-text-gradient">Testimonials</span>
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm sm:text-base text-[#9BAAC0]">
              Real ground reports and verified community testimonies across Rwanda.
            </p>
          </div>

          <section>
            <h2 className="font-isoko-display text-2xl font-bold text-[#F5F7FB] mb-6">
              Field Stories ({data.stories.length})
            </h2>

            {data.stories.length === 0 ? (
              <div className="rounded-xl border border-[#253752] bg-[#101A2B] p-10 text-center text-sm text-[#9BAAC0]">
                No ground stories have been published yet.
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-3">
                {data.stories.map((story) => {
                  const formattedDate = story.photoDate
                    ? new Date(story.photoDate).toLocaleDateString("en-GB", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })
                    : null;
                  return (
                    <Link
                      key={story.id}
                      href={`/stories/${story.id}`}
                      className="isoko-hover-lift group flex flex-col overflow-hidden rounded-xl border border-[#253752] bg-[#101A2B]"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#162338]">
                        <SafePublicImage
                          src={story.imageUrl}
                          alt={story.title}
                          loading="lazy"
                          fallbackLabel={story.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101A2B]/80 via-transparent to-transparent" />
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <div className="text-xs font-medium text-[#FFB347]">
                          {[story.location, formattedDate].filter(Boolean).join(" · ") ||
                            "Field Report"}
                        </div>
                        <h3 className="font-isoko-display mt-1.5 text-lg font-bold text-[#F5F7FB] group-hover:text-[#F68211] transition-colors">
                          {story.title}
                        </h3>
                        <p className="mt-2 line-clamp-3 flex-1 text-sm text-[#9BAAC0]">
                          {story.excerpt}
                        </p>
                        <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#F68211] group-hover:text-[#FFB347] transition-colors">
                          <span>Read Story</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          {familyTestimonies.length > 0 && (
            <section className="border-t border-[#253752] pt-12">
              <h2 className="font-isoko-display text-2xl font-bold text-[#F5F7FB] mb-6">
                Beneficiary Testimonials ({familyTestimonies.length})
              </h2>
              <div className="grid gap-6 md:grid-cols-2">
                {familyTestimonies.map((fam) => (
                  <Link
                    key={fam.id}
                    href={`/beneficiaries/${fam.id}`}
                    className="isoko-hover-lift group rounded-xl border border-[#253752] bg-[#101A2B] p-6"
                  >
                    <p className="text-sm leading-relaxed text-[#F5F7FB]">
                      &ldquo;{fam.storyExcerpt}&rdquo;
                    </p>
                    <div className="mt-4 flex items-center justify-between text-xs text-[#9BAAC0]">
                      <span>
                        <strong className="text-[#F5F7FB]">{fam.fullName}</strong> &middot;{" "}
                        {fam.locationLabel}
                      </span>
                      <span className="font-semibold text-[#FFB347] group-hover:text-[#F68211] transition-colors">
                        View Family Profile &rarr;
                      </span>
                    </div>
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

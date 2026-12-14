import Link from "next/link";
import { ArrowLeft, ArrowRight, ImageIcon } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import { getPublicWebsiteData } from "@/components/public/public-data";

export const dynamic = "force-dynamic";

export default async function PublicStoriesPage() {
  const data = await getPublicWebsiteData();
  const familyTestimonies = data.families.filter((f) => f.hasTestimony);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#101827] antialiased">
      <PublicNavbar activePath="/stories" />

      <main className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="border-b border-[#E2E8F0] pb-6">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#101827]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Homepage</span>
            </Link>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#101827] sm:text-4xl">
              Stories &amp; Testimonials
            </h1>
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#475569]">
              Real ground reports and verified community testimonies across Rwanda.
            </p>
          </div>

          <section>
            <h2 className="text-xl font-bold text-[#101827] mb-6">
              Field Stories ({data.stories.length})
            </h2>

            {data.stories.length === 0 ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-10 text-center text-sm text-[#475569]">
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
                      className="group flex flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white transition-all hover:border-[#FF8A00]"
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#F1F5F9]">
                        {story.imageUrl ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={story.imageUrl}
                            alt={story.title}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[#64748B]">
                            <ImageIcon className="h-8 w-8" />
                          </div>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <div className="text-xs font-medium text-[#B85400]">
                          {[story.location, formattedDate].filter(Boolean).join(" · ") ||
                            "Field Report"}
                        </div>
                        <h3 className="mt-1.5 text-lg font-bold text-[#101827] group-hover:text-[#B85400]">
                          {story.title}
                        </h3>
                        <p className="mt-2 line-clamp-3 flex-1 text-sm text-[#475569]">
                          {story.excerpt}
                        </p>
                        <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#B85400] group-hover:text-[#101827]">
                          <span>Read Story</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          {familyTestimonies.length > 0 && (
            <section className="border-t border-[#E2E8F0] pt-12">
              <h2 className="text-xl font-bold text-[#101827] mb-6">
                Beneficiary Testimonials ({familyTestimonies.length})
              </h2>
              <div className="grid gap-6 md:grid-cols-2">
                {familyTestimonies.map((fam) => (
                  <Link
                    key={fam.id}
                    href={`/beneficiaries/${fam.id}`}
                    className="group rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-6 transition-all hover:border-[#FF8A00]"
                  >
                    <p className="text-sm leading-relaxed text-[#101827]">
                      &ldquo;{fam.storyExcerpt}&rdquo;
                    </p>
                    <div className="mt-4 flex items-center justify-between text-xs text-[#475569]">
                      <span>
                        <strong className="text-[#101827]">{fam.fullName}</strong> &middot;{" "}
                        {fam.locationLabel}
                      </span>
                      <span className="font-semibold text-[#B85400] group-hover:underline">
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

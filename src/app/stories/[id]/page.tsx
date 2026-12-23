import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, MapPin, User } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import { getPublicWebsiteData } from "@/components/public/public-data";
import { SafePublicImage } from "@/components/public/ImageUnavailableCard";

export const dynamic = "force-dynamic";

export default async function StoryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getPublicWebsiteData();
  const story = data.stories.find((s) => s.id === id);

  if (!story) {
    notFound();
  }

  const formattedDate = story.photoDate
    ? new Date(story.photoDate).toLocaleDateString("en-GB", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  const otherStories = data.stories.filter((s) => s.id !== story.id).slice(0, 3);

  return (
    <div className="isoko-site min-h-screen bg-[#0B121E] text-[#F5F7FB] antialiased">
      <PublicNavbar activePath="/stories" />

      <main className="py-12 sm:py-16">
        <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8 isoko-page-enter">
          <div>
            <Link
              href="/stories"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9BAAC0] hover:text-[#F68211] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Stories &amp; Testimonials</span>
            </Link>

            <h1 className="font-isoko-display mt-4 text-3xl font-bold tracking-tight text-[#F5F7FB] sm:text-5xl">
              {story.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#9BAAC0]">
              {story.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#F68211]" />
                  <span>{story.location}</span>
                </span>
              )}
              {formattedDate && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#FFB347]" />
                  <span>{formattedDate}</span>
                </span>
              )}
              {story.author && (
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-[#F68211]" />
                  <span>Documented by {story.author}</span>
                </span>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#253752] bg-[#101A2B]">
            <SafePublicImage
              src={story.imageUrl}
              alt={story.title}
              fallbackLabel={story.title}
              fallbackClassName="aspect-[16/9] w-full"
              className="max-h-[520px] w-full object-cover"
            />
          </div>

          <div className="rounded-xl border border-[#253752] bg-[#101A2B] p-6 sm:p-8">
            <p className="text-base leading-relaxed text-[#F5F7FB] whitespace-pre-line">
              {story.body}
            </p>
          </div>

          {otherStories.length > 0 && (
            <section className="border-t border-[#253752] pt-10">
              <h2 className="font-isoko-display text-2xl font-bold text-[#F5F7FB] mb-4">More Stories</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                {otherStories.map((other) => (
                  <Link
                    key={other.id}
                    href={`/stories/${other.id}`}
                    className="isoko-hover-lift rounded-xl border border-[#253752] bg-[#101A2B] p-4"
                  >
                    <div className="text-xs text-[#FFB347] font-medium">
                      {other.location || "Field Report"}
                    </div>
                    <div className="mt-1 text-sm font-bold text-[#F5F7FB] line-clamp-2">
                      {other.title}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>
      </main>

      <PublicFooter />
    </div>
  );
}

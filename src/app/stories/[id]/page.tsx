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
    <div className="min-h-screen bg-[#F8FAFC] text-[#101827] antialiased">
      <PublicNavbar activePath="/stories" />

      <main className="py-12 sm:py-16">
        <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div>
            <Link
              href="/stories"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#101827]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Stories &amp; Testimonials</span>
            </Link>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#101827] sm:text-4xl">
              {story.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#475569]">
              {story.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#B85400]" />
                  <span>{story.location}</span>
                </span>
              )}
              {formattedDate && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#B85400]" />
                  <span>{formattedDate}</span>
                </span>
              )}
              {story.author && (
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-[#B85400]" />
                  <span>Documented by {story.author}</span>
                </span>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F1F5F9]">
            <SafePublicImage
              src={story.imageUrl}
              alt={story.title}
              fallbackLabel={story.title}
              fallbackClassName="aspect-[16/9] w-full"
              className="max-h-[520px] w-full object-cover"
            />
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-6 sm:p-8">
            <p className="text-base leading-relaxed text-[#101827] whitespace-pre-line">
              {story.body}
            </p>
          </div>

          {otherStories.length > 0 && (
            <section className="border-t border-[#E2E8F0] pt-10">
              <h2 className="text-lg font-bold text-[#101827] mb-4">More Stories</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                {otherStories.map((other) => (
                  <Link
                    key={other.id}
                    href={`/stories/${other.id}`}
                    className="rounded-xl border border-[#E2E8F0] bg-white p-4 hover:border-[#FF8A00] transition-colors"
                  >
                    <div className="text-xs text-[#B85400] font-medium">
                      {other.location || "Field Report"}
                    </div>
                    <div className="mt-1 text-sm font-bold text-[#101827] line-clamp-2">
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

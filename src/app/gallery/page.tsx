import { getPublishedGalleryItems, getStorageFieldPhotos } from "@/lib/gallery";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import GalleryCollection from "@/components/public/gallery-collection";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  let items: Array<{
    id: string;
    title: string;
    description: string | null;
    imageUrl: string;
    category: string | null;
    location: string | null;
    photoDate: Date | string | null;
    photographer: string | null;
  }> = [];

  try {
    const [dbItems, allFieldPhotos] = await Promise.all([
      getPublishedGalleryItems().catch(() => []),
      getStorageFieldPhotos(120).catch(() => []),
    ]);

    const dbMetaByUrl = new Map(dbItems.map((d) => [d.imageUrl, d]));
    items = allFieldPhotos.map((p) => {
      const dbMatch = dbMetaByUrl.get(p.imageUrl);
      return {
        id: p.id,
        title: dbMatch?.title || p.title,
        description: dbMatch?.description ?? p.description,
        imageUrl: p.imageUrl,
        category: dbMatch?.category ?? p.category,
        location: dbMatch?.location ?? p.location,
        photoDate: dbMatch?.photoDate ?? null,
        photographer: dbMatch?.photographer ?? null,
      };
    });
  } catch (error) {
    console.error("Failed to load gallery items:", error);
  }

  const categories = Array.from(
    new Set(
      items
        .map((item) => item.category?.trim())
        .filter((cat): cat is string => Boolean(cat))
    )
  );

  return (
    <div className="isoko-site min-h-screen bg-[#0B121E] text-[#F5F7FB] antialiased">
      <PublicNavbar activePath="/gallery" />

      <section className="relative overflow-hidden border-b border-[#253752] bg-[#081426]/45 pt-16 pb-14 sm:pt-20 sm:pb-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#F68211]/18 blur-3xl animate-isoko-float-soft"
        />
        <div className="app-container relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 isoko-page-enter">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FFB347]">
              Field Documentation
            </p>
            <h1 className="font-isoko-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-5xl text-balance">
              Project Field <span className="isoko-text-gradient">Gallery</span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#9BAAC0] sm:text-base">
              A visual narrative of rural families, livestock assets, veterinary follow-ups,
              and revolving community impact across Rwanda.
            </p>
            {items.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#9BAAC0]">
                <span className="tabular-nums text-[#FFB347] font-bold">{items.length}</span>
                <span>{items.length === 1 ? "photograph" : "photographs"}</span>
                {categories.length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums text-[#F5F7FB] font-bold">{categories.length}</span>
                    <span>{categories.length === 1 ? "category" : "categories"}</span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <main className="app-container mx-auto max-w-7xl px-4 py-12 sm:py-16 sm:px-6 lg:px-8">
        {items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#253752] bg-[#101A2B] p-12 text-center text-[#9BAAC0]">
            <p className="text-sm font-medium">
              Our gallery is currently being curated. Please check back shortly.
            </p>
          </div>
        ) : (
          <GalleryCollection
            items={items.map((item) => ({
              id: item.id,
              title: item.title,
              description: item.description,
              imageUrl: item.imageUrl,
              category: item.category,
              location: item.location,
              photoDate: item.photoDate,
              photographer: item.photographer,
            }))}
            categories={categories}
          />
        )}

        <div className="mt-12 text-center">
          <Link
            href="/"
            prefetch={false}
            className="isoko-hover-glow inline-flex items-center gap-2 rounded-lg bg-[#F68211] px-6 py-3 text-xs sm:text-sm font-semibold text-[#0B121E] hover:bg-[#DC6E06] transition-all shadow-lg shadow-[#F68211]/25 whitespace-nowrap"
          >
            <span>Back to Home</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

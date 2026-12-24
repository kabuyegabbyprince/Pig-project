import { getPublishedGalleryItems, getStorageFieldPhotos } from "@/lib/gallery";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import GalleryCollection from "@/components/public/gallery-collection";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import sowPigletsImg from "@/assets/images/sow_piglets_rwanda_farm_1798062753465.jpg";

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

  // Ensure the signature rural farm sow & piglets photo leads the field gallery
  items.unshift({
    id: "featured-sow-piglets",
    title: "Mother Sow & Piglets on Cooperative Farm",
    description:
      "Clean, biosecure rural pig husbandry supporting revolving village pass-on growth.",
    imageUrl: sowPigletsImg.src,
    category: "Livestock",
    location: "Rusororo Sector · Gasabo District",
    photoDate: null,
    photographer: null,
  });

  return (
    <div className="isoko-site isoko-page-white min-h-screen flex flex-col bg-white dark:bg-[#141917] text-black dark:text-white antialiased">
      <PublicNavbar activePath="/gallery" />

      <main className="flex-1 pt-[64px]">
        <section className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 pt-8 pb-12 sm:pt-10 sm:pb-14">
          {/* Centered Title Header */}
          <div className="text-center max-w-2xl mx-auto mb-5">
            <h1 className="font-isoko-display text-2xl sm:text-4xl font-bold tracking-tight text-black dark:text-[#86EFAC]">
              Our Gallery
            </h1>
          </div>

          {items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#C7D4CC] dark:border-[#34403A] bg-white dark:bg-[#1D2421] p-12 text-center text-black dark:text-[#D1D8D3]">
              <p className="text-sm font-medium">
                Our gallery is currently being curated. Please check back shortly.
              </p>
            </div>
          ) : (
            <GalleryCollection items={items} />
          )}

          <div className="mt-12 text-center">
            <Link
              href="/"
              prefetch={false}
              className="isoko-hover-glow inline-flex items-center gap-2 rounded-lg bg-[#1F7A4D] hover:bg-[#17603B] px-6 py-3 text-xs sm:text-sm font-semibold text-white transition-all whitespace-nowrap"
            >
              <span>Back to Home</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

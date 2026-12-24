import Link from "next/link";
import { GEBYIAN_WEBSITE_URL } from "@/lib/config";
import FooterNewsletter from "./FooterNewsletter";

export default function PublicFooter() {
  return (
    <footer className="keep-dark relative overflow-hidden border-t border-white/15 bg-[#2B3330] text-white">
      <FooterNewsletter />

      {/* Bottom Sitemap & Legal */}
      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-5 py-4 text-[11px] text-white/75 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <span>
            &copy; {new Date().getFullYear()} Pig Project Rwanda &middot; Staff portal access is managed separately.
          </span>
          <div className="flex flex-wrap items-center gap-4 font-medium text-white/90">
            <Link href="/partner" prefetch={false} className="transition-colors hover:text-white hover:underline">
              Partner Portal
            </Link>
            <Link href="/donate" prefetch={false} className="transition-colors hover:text-white hover:underline">
              Donate
            </Link>
            <Link href="/gallery" prefetch={false} className="transition-colors hover:text-white hover:underline">
              Gallery
            </Link>
            <Link href="/team" prefetch={false} className="transition-colors hover:text-white hover:underline">
              Partners
            </Link>
            <Link href="/store" prefetch={false} className="transition-colors hover:text-white hover:underline">
              Livestock Store
            </Link>
            <a
              href={GEBYIAN_WEBSITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-white hover:underline"
            >
              Gebyian Website
            </a>
            <Link href="/contact" className="transition-colors hover:text-white hover:underline">
              Contact
            </Link>
            <Link href="/login" prefetch={false} className="transition-colors hover:text-white hover:underline">
              Staff Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

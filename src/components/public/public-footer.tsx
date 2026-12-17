import Link from "next/link";
import { GEBYIAN_WEBSITE_URL } from "@/lib/config";

export default function PublicFooter() {
  return (
    <footer className="border-t border-[#E2E8F0] bg-[#FAFAF8] py-8 text-[14px] text-[#556172]">
      <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-4 px-5">
        <span>
          &copy; {new Date().getFullYear()} Pig Project Rwanda &middot; Staff sign-in is a
          separate admin dashboard.
        </span>
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
          <Link href="/partner" prefetch={false} className="hover:text-[#101827]">
            Partner Portal
          </Link>
          <Link href="/donate" prefetch={false} className="hover:text-[#101827]">
            Donate
          </Link>
          <Link href="/gallery" prefetch={false} className="hover:text-[#101827]">
            Gallery
          </Link>
          <Link href="/team" prefetch={false} className="hover:text-[#101827]">
            Partners
          </Link>
          <Link href="/store" prefetch={false} className="hover:text-[#101827]">
            Livestock Store
          </Link>
          <a
            href={GEBYIAN_WEBSITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#101827]"
          >
            Gebyian Website
          </a>
          <Link href="/contact" className="hover:text-[#101827]">
            Contact
          </Link>
          <Link href="/login" prefetch={false} className="hover:text-[#101827]">
            Staff Login
          </Link>
        </div>
      </div>
    </footer>
  );
}

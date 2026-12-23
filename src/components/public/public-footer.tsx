import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { GEBYIAN_WEBSITE_URL } from "@/lib/config";

export default function PublicFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-[#253752] bg-[#0B121E] text-[#F5F7FB]">
      {/* Subtle Ambient Red Glow matching isokogroups.com */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-0 h-72 w-72 rounded-full bg-[#F68211]/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-12 h-64 w-64 rounded-full bg-[#081426]/60 blur-3xl"
      />

      {/* Closing CTA Band (Compact) */}
      <div className="relative border-b border-[#253752]">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-7 grid gap-4 py-6 sm:py-7 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#F68211] mb-1">
              One Pig &middot; One Family &middot; One Cycle
            </p>
            <h2 className="font-isoko-display text-balance-safe text-2xl sm:text-3xl font-bold text-[#F5F7FB] leading-tight">
              Help the revolving fund{" "}
              <span className="isoko-text-gradient">reach every village.</span>
            </h2>
          </div>
          <div className="flex flex-col gap-2.5 lg:items-end">
            <div className="flex flex-wrap gap-2.5 lg:justify-end">
              <Link
                href="/partner"
                prefetch={false}
                className="isoko-hover-glow inline-flex items-center gap-1.5 rounded-lg bg-[#F68211] hover:bg-[#DC6E06] px-4 py-2 text-xs sm:text-sm font-semibold text-[#0B121E] whitespace-nowrap shrink-0"
              >
                <span>Open Partner Portal</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/donate"
                prefetch={false}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#253752] bg-[#101A2B] hover:border-[#F68211] px-4 py-2 text-xs sm:text-sm font-semibold text-[#F5F7FB] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Support a Family</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Contact Strip */}
      <div className="relative border-b border-[#253752] bg-[#081426]/45">
        <ul className="mx-auto max-w-[1280px] px-5 sm:px-7 grid divide-y divide-[#253752] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <li className="sm:px-6 sm:first:pl-0 sm:last:pr-0">
            <a
              href="tel:+250781219911"
              className="group flex items-center gap-4 py-5 transition-colors"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#F68211]/15 text-[#F68211] transition-colors group-hover:bg-[#F68211] group-hover:text-[#0B121E]">
                <Phone className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9BAAC0]">
                  Executive &amp; Field Desk
                </span>
                <span className="mt-0.5 block truncate text-sm font-medium text-[#F5F7FB]">
                  +250 781 219 911
                </span>
              </span>
            </a>
          </li>
          <li className="sm:px-6 sm:first:pl-0 sm:last:pr-0">
            <a
              href="mailto:pigprojectfund@gmail.com"
              className="group flex items-center gap-4 py-5 transition-colors"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#F68211]/15 text-[#F68211] transition-colors group-hover:bg-[#F68211] group-hover:text-[#0B121E]">
                <Mail className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9BAAC0]">
                  Write to Leadership
                </span>
                <span className="mt-0.5 block truncate text-sm font-medium text-[#F5F7FB]">
                  pigprojectfund@gmail.com
                </span>
              </span>
            </a>
          </li>
          <li className="sm:px-6 sm:first:pl-0 sm:last:pr-0">
            <Link
              href="/contact"
              className="group flex items-center gap-4 py-5 transition-colors"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#FFB347]/15 text-[#FFB347] transition-colors group-hover:bg-[#FFB347] group-hover:text-[#1f160a]">
                <MapPin className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9BAAC0]">
                  Operational Zone
                </span>
                <span className="mt-0.5 block truncate text-sm font-medium text-[#F5F7FB]">
                  Rusororo Sector &middot; Gasabo District, Kigali
                </span>
              </span>
            </Link>
          </li>
        </ul>
      </div>

      {/* Bottom Sitemap & Legal */}
      <div className="mx-auto max-w-[1280px] px-5 sm:px-7 relative flex flex-col gap-6 py-8 sm:flex-row sm:items-center sm:justify-between text-xs text-[#9BAAC0]">
        <span>
          &copy; {new Date().getFullYear()} Pig Project Rwanda &middot; Staff portal access is managed separately.
        </span>
        <div className="flex flex-wrap items-center gap-5 font-medium text-[#CFD9E8]">
          <Link href="/partner" prefetch={false} className="hover:text-[#F68211] transition-colors">
            Partner Portal
          </Link>
          <Link href="/donate" prefetch={false} className="hover:text-[#F68211] transition-colors">
            Donate
          </Link>
          <Link href="/gallery" prefetch={false} className="hover:text-[#F68211] transition-colors">
            Gallery
          </Link>
          <Link href="/team" prefetch={false} className="hover:text-[#F68211] transition-colors">
            Partners
          </Link>
          <Link href="/store" prefetch={false} className="hover:text-[#F68211] transition-colors">
            Livestock Store
          </Link>
          <a
            href={GEBYIAN_WEBSITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#F68211] transition-colors"
          >
            Gebyian Website
          </a>
          <Link href="/contact" className="hover:text-[#F68211] transition-colors">
            Contact
          </Link>
          <Link href="/login" prefetch={false} className="hover:text-[#F68211] transition-colors">
            Staff Login
          </Link>
        </div>
      </div>
    </footer>
  );
}

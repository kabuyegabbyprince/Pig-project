"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

const PUBLIC_NAV_LINKS = [
  { href: "/#home", label: "Home" },
  { href: "/#cooperatives", label: "Cooperatives" },
  { href: "/#beneficiaries", label: "Beneficiaries" },
  { href: "/#impact", label: "Impact" },
  { href: "/donate", label: "Donate" },
  { href: "/gallery", label: "Gallery" },
];

export default function PublicNavbar({ activePath: _activePath }: { activePath?: string }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-[#E2E8F0] bg-[#FAFAF8]">
      <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-4 px-5">
        <Link
          href="/"
          prefetch={false}
          aria-label="Pig Project Rwanda home"
          className="flex shrink-0 items-center gap-2.5"
        >
          <span className="inline-flex items-center justify-center rounded-lg border border-[#E2E8F0] bg-white p-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/pplog-.png"
              alt="Pig Project Rwanda"
              className="h-7 w-auto object-contain"
            />
          </span>
          <span className="ppr-display text-[18px] sm:text-[20px] text-[#101827] whitespace-nowrap shrink-0">
            Pig Project Rwanda
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-5" aria-label="Main navigation">
          {PUBLIC_NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              prefetch={false}
              className="whitespace-nowrap shrink-0 text-[15px] text-[#556172] hover:text-[#101827] transition-colors py-1"
            >
              {label}
            </Link>
          ))}
          {/* Partner Portal button with yellow box model */}
          <Link
            href="/partner"
            prefetch={false}
            className="whitespace-nowrap shrink-0 text-[14px] font-semibold text-[#101827] bg-[#FF8A00] hover:bg-[#E67600] px-3.5 py-1.5 rounded-lg shadow-xs transition-colors"
          >
            Partner Portal
          </Link>
          {/* Staff Login button with yellow box model */}
          <Link
            href="/login"
            prefetch={false}
            className="whitespace-nowrap shrink-0 text-[14px] font-semibold text-[#101827] bg-[#FF8A00] hover:bg-[#E67600] px-3.5 py-1.5 rounded-lg shadow-xs transition-colors"
          >
            Staff Login
          </Link>
        </nav>

        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#101827]"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2E8F0] bg-white px-5 py-3">
          <nav className="flex flex-col gap-2">
            {PUBLIC_NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#101827] hover:bg-[#F2F4F7]"
              >
                {label}
              </Link>
            ))}
            <Link
              href="/partner"
              prefetch={false}
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-[#101827] bg-[#FF8A00] text-center"
            >
              Partner Portal
            </Link>
            <Link
              href="/login"
              prefetch={false}
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-[#101827] bg-[#FF8A00] text-center"
            >
              Staff Login
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

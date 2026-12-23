"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

const PUBLIC_NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/cooperatives", label: "Cooperatives" },
  { href: "/beneficiaries", label: "Beneficiaries" },
  { href: "/gallery", label: "Gallery" },
  { href: "/impact", label: "Impact" },
];

export default function PublicNavbar({ activePath }: { activePath?: string }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      data-route={activePath ?? "/"}
      className="fixed top-0 left-0 right-0 z-50 border-b border-[#253752] bg-[#0B121E]/85 backdrop-blur-md"
    >
      <div className="mx-auto flex h-[64px] max-w-[1280px] items-center justify-between gap-6 px-5 sm:px-7">
        <Link
          href="/"
          prefetch={false}
          aria-label="Pig Project Rwanda home"
          className="flex shrink-0 items-center gap-2.5 group"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/pplog-.png"
            alt="Pig Project Rwanda"
            className="h-8 w-8 rounded-full bg-white p-0.5 object-contain transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6"
          />
          <span className="font-isoko-display whitespace-nowrap shrink-0 text-[17px] sm:text-[19px] font-bold tracking-tight text-[#F5F7FB]">
            PIG PROJECT <span className="text-[#F68211]">RWANDA</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-5" aria-label="Main navigation">
          {PUBLIC_NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              prefetch={false}
              className="whitespace-nowrap shrink-0 text-[14px] font-medium text-[#9BAAC0] hover:text-[#F5F7FB] transition-colors py-1"
            >
              {label}
            </Link>
          ))}
          <div className="flex items-center gap-2.5 pl-2">
            <ThemeToggle />
            <Link
              href="/partner"
              prefetch={false}
              className="isoko-hover-glow whitespace-nowrap shrink-0 rounded-lg bg-[#F68211] hover:bg-[#DC6E06] px-4 py-2 text-[13px] font-semibold text-[#0B121E] transition-colors"
            >
              Partner Portal
            </Link>
            <Link
              href="/login"
              prefetch={false}
              className="whitespace-nowrap shrink-0 rounded-lg border border-[#253752] bg-[#101A2B] hover:border-[#F68211] hover:text-white px-4 py-2 text-[13px] font-semibold text-[#F5F7FB] transition-colors"
            >
              Staff Login
            </Link>
          </div>
        </nav>

        <div className="md:hidden flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#253752] bg-[#101A2B] text-[#F5F7FB]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#253752] bg-[#0B121E] px-5 py-4 shadow-2xl">
          <nav className="flex flex-col gap-1.5">
            {PUBLIC_NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#F5F7FB] hover:bg-[#1f1f1f]"
              >
                {label}
              </Link>
            ))}
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <Link
                href="/partner"
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-bold text-[#0B121E] bg-[#F68211] text-center"
              >
                Partner Portal
              </Link>
              <Link
                href="/login"
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg border border-[#253752] bg-[#101A2B] px-3 py-2.5 text-sm font-semibold text-[#F5F7FB] text-center"
              >
                Staff Login
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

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
      className="fixed top-0 left-0 right-0 z-50 bg-white/95 dark:bg-[#141917]/95 backdrop-blur-md"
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
            src="/pplog-.png?v=4"
            alt="Pig Project Rwanda"
            className="h-8 w-8 rounded-full bg-white p-0.5 object-contain transition-transform duration-300 group-hover:scale-105"
          />
          <span className="font-isoko-display whitespace-nowrap shrink-0 text-[16px] sm:text-[18px] font-bold tracking-tight text-black dark:text-white">
            PIG PROJECT RWANDA
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-5" aria-label="Main navigation">
          {PUBLIC_NAV_LINKS.map(({ href, label }) => {
            const isActive = activePath === href;
            return (
              <Link
                key={href}
                href={href}
                prefetch={false}
                className={`whitespace-nowrap shrink-0 text-[13.5px] font-medium transition-colors py-1.5 ${
                  isActive
                    ? "text-black dark:text-white font-semibold border-b-2 border-[#166534] dark:border-[#86EFAC]"
                    : "text-black dark:text-[#C4CEC8] hover:text-black dark:hover:text-white"
                }`}
              >
                {label}
              </Link>
            );
          })}
          <div className="flex items-center gap-2.5 pl-2">
            <ThemeToggle />
            <Link
              href="/partner"
              prefetch={false}
              className="whitespace-nowrap shrink-0 rounded-md bg-[#166534] hover:bg-[#14532D] px-4 py-2 text-[13px] font-semibold text-white transition-colors"
            >
              Partner Portal
            </Link>
            <Link
              href="/login"
              prefetch={false}
              className="whitespace-nowrap shrink-0 rounded-md border border-[#D4DCD7] dark:border-[#34403A] bg-white dark:bg-[#1D2421] hover:border-[#166534] px-4 py-2 text-[13px] font-semibold text-black dark:text-white transition-colors"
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
            className="flex h-10 w-10 items-center justify-center rounded-md border border-[#D4DCD7] dark:border-[#34403A] bg-white dark:bg-[#1D2421] text-[#111814] dark:text-white"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Signature Tri-Color Accent Divider */}
      <div className="flex h-[3px] w-full" aria-hidden="true">
        <span className="w-1/3 bg-[#00A1DE]" />
        <span className="w-1/3 bg-[#FAD201]" />
        <span className="w-1/3 bg-[#166534]" />
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2E8F0] dark:border-[#2E3833] bg-white dark:bg-[#141917] px-5 py-4 shadow-2xl">
          <nav className="flex flex-col gap-1.5">
            {PUBLIC_NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3.5 py-2.5 text-sm font-medium text-black dark:text-white hover:bg-black/5 dark:hover:bg-white/5"
              >
                {label}
              </Link>
            ))}
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <Link
                href="/partner"
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-bold text-white bg-[#1F7A4D] hover:bg-[#17603B] text-center"
              >
                Partner Portal
              </Link>
              <Link
                href="/login"
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg border border-[#D4DCD7] dark:border-[#34403A] bg-white dark:bg-[#1D2421] px-3 py-2.5 text-sm font-semibold text-black dark:text-white text-center"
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

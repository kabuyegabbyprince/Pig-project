"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Menu,
  X,
} from "lucide-react";
import PublicFooter from "@/components/public/public-footer";
import type { PublicPortalPayload } from "@/lib/public-portal-data";
import type {
  PublicBeneficiarySummary,
  PublicCooperativeSummary,
  PublicGalleryCard,
  PublicHeroData,
  PublicPaymentInfo,
  PublicProjectAreaSummary,
  PublicTeamMemberCard,
} from "@/lib/public-portal-types";
import { CooperativeDetailView } from "@/components/public/CooperativeDetailView";
import { SafePublicImage } from "@/components/public/ImageUnavailableCard";
import {
  RwandaImpactExplorer,
  type ImpactExplorerTab,
} from "@/components/public/RwandaImpactExplorer";
import { SupportSectionView } from "@/components/public/SupportSectionView";
import HeroBackgroundSlideshow from "@/components/public/HeroBackgroundSlideshow";
import { BeneficiariesStatsView } from "@/components/public/BeneficiariesStatsView";
import { ThemeToggle } from "@/components/ThemeToggle";

type PageView =
  | "home"
  | "cooperatives"
  | "coop"
  | "beneficiaries"
  | "ben"
  | "impact"
  | "support";

interface HomePageClientProps {
  heroData: PublicHeroData;
  totalBeneficiaries: number;
  totalPigsDistributed: number;
  litterbornCount: number;
  returnedPiglets: number;
  cooperatives: PublicCooperativeSummary[];
  beneficiaries: PublicBeneficiarySummary[];
  teamMembers: PublicTeamMemberCard[];
  galleryItems: PublicGalleryCard[];
  stories?: PublicGalleryCard[];
  storagePhotos?: PublicGalleryCard[];
  paymentInfo: PublicPaymentInfo;
  projectAreaSummaries?: PublicProjectAreaSummary[];
}

export function HomePageClient(initialProps: HomePageClientProps) {
  const [liveOverride, setLiveOverride] = useState<PublicPortalPayload | null>(null);

  const heroData = liveOverride?.heroData ?? initialProps.heroData;
  const totalBeneficiaries =
    liveOverride?.totalBeneficiaries ?? initialProps.totalBeneficiaries;
  const totalPigsDistributed =
    liveOverride?.totalPigsDistributed ?? initialProps.totalPigsDistributed;
  const litterbornCount =
    liveOverride?.litterbornCount ?? initialProps.litterbornCount;
  const returnedPiglets =
    liveOverride?.returnedPiglets ?? initialProps.returnedPiglets;
  const cooperatives = liveOverride?.cooperatives ?? initialProps.cooperatives;
  const beneficiaries = liveOverride?.beneficiaries ?? initialProps.beneficiaries;
  const galleryItems = useMemo(
    () => liveOverride?.galleryItems ?? initialProps.galleryItems ?? [],
    [liveOverride?.galleryItems, initialProps.galleryItems]
  );
  const storagePhotos = useMemo(
    () => liveOverride?.storagePhotos ?? initialProps.storagePhotos ?? [],
    [liveOverride?.storagePhotos, initialProps.storagePhotos]
  );
  const paymentInfo = liveOverride?.paymentInfo ?? initialProps.paymentInfo;
  const projectAreaSummaries = useMemo(
    () => liveOverride?.projectAreaSummaries ?? initialProps.projectAreaSummaries ?? [],
    [liveOverride?.projectAreaSummaries, initialProps.projectAreaSummaries]
  );

  const featuredGalleryPhotos = useMemo<PublicGalleryCard[]>(() => {
    const picked: PublicGalleryCard[] = [];
    const seen = new Set<string>();
    const add = (card: PublicGalleryCard) => {
      if (picked.length >= 4) return;
      const url = card.imageUrl?.trim();
      if (!url) return;
      if (/LYNARTSTUDIO\._8_a86930a1/i.test(url)) return;
      const key = url.split("?")[0].toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      picked.push({ ...card, imageUrl: url });
    };

    for (const item of galleryItems) add(item);
    for (const item of storagePhotos) add(item);

    const defaults: PublicGalleryCard[] = [
      {
        id: "gallery-spotlight-1",
        title: "Starter Pigs Ready for Placement",
        description: null,
        imageUrl: "/assets/aistudio/DONE._2_a7a4ec79.jpg",
        category: "Livestock",
        location: "Gasabo District",
      },
      {
        id: "gallery-spotlight-2",
        title: "Cooperative Families Gathering",
        description: null,
        imageUrl: "/assets/aistudio/LYNARTSTUDIO_28_52219388.jpg",
        category: "Community",
        location: "Rusororo Sector",
      },
      {
        id: "gallery-spotlight-3",
        title: "Cooperative Leadership Workshop",
        description: null,
        imageUrl: "/assets/aistudio/LYNARTSTUDIO_24_0b71f65e.jpg",
        category: "Training",
        location: "Gasabo District",
      },
      {
        id: "gallery-spotlight-4",
        title: "Field Livestock Inspection",
        description: null,
        imageUrl: "/assets/aistudio/DONE._3_a1628cc8.jpg",
        category: "Livestock",
        location: "Rusororo Sector",
      },
    ];
    for (const d of defaults) add(d);

    return picked.slice(0, 4);
  }, [galleryItems, storagePhotos]);

  const refreshLiveOverview = useCallback(async () => {
    try {
      const res = await fetch("/api/public/overview", { cache: "no-store" });
      if (!res.ok) return;
      const json = (await res.json()) as {
        success?: boolean;
        data?: PublicPortalPayload;
      };
      if (json.success && json.data) {
        setLiveOverride(json.data);
      }
    } catch {
      // Keep existing hydrated data on transient network failure
    }
  }, []);

  useEffect(() => {
    const onFocus = () => {
      void refreshLiveOverview();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refreshLiveOverview]);

  const [mobileOpen, setMobileOpen] = useState(false);

  // Interactive client router state (hash-synced)
  const [activeView, setActiveView] = useState<PageView>("home");
  const [selectedCoopId, setSelectedCoopId] = useState<string | null>(null);
  const [impactTab, setImpactTab] = useState<ImpactExplorerTab>("all");

  // Directory filters
  const [coopSearch, setCoopSearch] = useState("");
  const [coopDistrictFilter, setCoopDistrictFilter] = useState("");
  const [coopSectorFilter, setCoopSectorFilter] = useState("");

  const navigateToHash = useCallback((rawHash: string) => {
    const clean = rawHash.replace(/^#/, "") || "home";
    if (typeof window !== "undefined") {
      window.history.pushState(null, "", `#${clean}`);
    }

    if (clean.startsWith("coop-")) {
      setSelectedCoopId(clean.slice(5));
      setActiveView("coop");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (clean.startsWith("ben-")) {
      setActiveView("beneficiaries");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (clean === "cooperatives") {
      setActiveView("cooperatives");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (clean === "beneficiaries") {
      setActiveView("beneficiaries");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (clean === "impact" || clean === "distributed" || clean === "returned") {
      setImpactTab(
        clean === "distributed"
          ? "distribution"
          : clean === "returned"
          ? "returns"
          : "all"
      );
      setActiveView("impact");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (clean === "donate" || clean === "partner" || clean === "support") {
      setActiveView("support");
      setTimeout(() => {
        if (clean === "donate" || clean === "partner") {
          document.getElementById(clean)?.scrollIntoView({ behavior: "smooth" });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }, 40);
      return;
    }

    setActiveView("home");
    if (clean === "how-it-works" || clean === "how" || clean === "about" || clean === "stories") {
      const targetId = clean === "how" ? "how-it-works" : clean;
      setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    const syncFromLocation = () => {
      const h = window.location.hash.replace(/^#/, "");
      if (!h) return;
      if (h.startsWith("coop-")) {
        setSelectedCoopId(h.slice(5));
        setActiveView("coop");
      } else if (h.startsWith("ben-") || h === "beneficiaries") {
        setActiveView("beneficiaries");
      } else if (h === "cooperatives") {
        setActiveView("cooperatives");
      } else if (h === "impact" || h === "distributed" || h === "returned") {
        setImpactTab(
          h === "distributed" ? "distribution" : h === "returned" ? "returns" : "all"
        );
        setActiveView("impact");
      } else if (h === "donate" || h === "partner" || h === "support") {
        setActiveView("support");
      } else {
        setActiveView("home");
      }
    };

    syncFromLocation();
    window.addEventListener("hashchange", syncFromLocation);
    return () => window.removeEventListener("hashchange", syncFromLocation);
  }, []);

  const districtOptions = useMemo(() => {
    return Array.from(new Set(cooperatives.map((c) => c.district).filter(Boolean))).sort();
  }, [cooperatives]);

  const sectorOptions = useMemo(() => {
    return Array.from(
      new Set(
        cooperatives
          .filter((c) => !coopDistrictFilter || c.district === coopDistrictFilter)
          .map((c) => c.sector)
          .filter(Boolean)
      )
    ).sort();
  }, [cooperatives, coopDistrictFilter]);

  const filteredCooperatives = useMemo(() => {
    const q = coopSearch.trim().toLowerCase();
    return cooperatives.filter((c) => {
      if (coopDistrictFilter && c.district !== coopDistrictFilter) return false;
      if (coopSectorFilter && c.sector !== coopSectorFilter) return false;
      if (!q) return true;
      return `${c.name} ${c.district} ${c.sector} ${c.cell} ${c.village}`
        .toLowerCase()
        .includes(q);
    });
  }, [cooperatives, coopDistrictFilter, coopSectorFilter, coopSearch]);

  const selectedCooperative = useMemo(
    () => cooperatives.find((c) => c.id === selectedCoopId) ?? cooperatives[0] ?? null,
    [cooperatives, selectedCoopId]
  );



  const renderCooperativeCard = (coop: PublicCooperativeSummary) => {
    return (
      <button
        key={coop.id}
        type="button"
        onClick={() => navigateToHash(`coop-${coop.id}`)}
        className="group relative block w-full overflow-hidden border border-[#DDE3DF] dark:border-[#34403A] border-t-2 border-t-[#111814] dark:border-t-[#86EFAC] bg-white dark:bg-[#1D2421] text-left shadow-xs hover:shadow-md transition-all cursor-pointer"
      >
        <div className="relative aspect-[5/4] w-full overflow-hidden bg-[#ECEFEF] dark:bg-[#252E2A]">
          <SafePublicImage
            src={coop.photoUrl}
            alt={coop.name}
            fallbackLabel={coop.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            fallbackClassName="h-full w-full border-0 rounded-none"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 border-t border-black/10 dark:border-white/10 bg-white/92 dark:bg-[#141917]/90 backdrop-blur-xs px-5 py-3.5">
            <h3 className="font-isoko-display truncate text-[18px] sm:text-[20px] font-bold tracking-tight text-black dark:text-white leading-snug">
              {coop.name}
            </h3>
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="isoko-site min-h-screen flex flex-col bg-[#0B121E] text-[#F5F7FB]">
      {/* ══════════════════════════════════════════════
          1. STICKY EDITORIAL HEADER WITH TRI-COLOR ACCENT RULE
          ══════════════════════════════════════════════ */}
      <header className="sticky top-0 z-50 bg-white/95 dark:bg-[#141917]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[64px] max-w-[1280px] items-center justify-between gap-6 px-5 sm:px-7">
          <button
            type="button"
            onClick={() => navigateToHash("home")}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer text-left group"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/pplog-.png?v=4"
              alt="Pig Project Rwanda"
              className="h-8 w-8 rounded-full bg-white p-0.5 object-contain transition-transform duration-300 group-hover:scale-105"
            />
            <span className="font-isoko-display text-[16px] sm:text-[18px] font-bold tracking-tight text-black dark:text-white whitespace-nowrap shrink-0">
              PIG PROJECT RWANDA
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-5" aria-label="Main navigation">
            <button
              type="button"
              onClick={() => navigateToHash("home")}
              className={`text-[13.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors py-1.5 ${
                activeView === "home"
                  ? "text-black dark:text-white font-semibold border-b-2 border-[#166534] dark:border-[#86EFAC]"
                  : "text-black dark:text-[#C4CEC8] hover:text-black dark:hover:text-white"
              }`}
            >
              Home
            </button>
            <Link
              href="/about"
              prefetch={false}
              className="text-[13.5px] font-medium text-black dark:text-[#C4CEC8] hover:text-black dark:hover:text-white whitespace-nowrap shrink-0 py-1.5 transition-colors"
            >
              About Us
            </Link>
            <button
              type="button"
              onClick={() => navigateToHash("cooperatives")}
              className={`text-[13.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors py-1.5 ${
                activeView === "cooperatives"
                  ? "text-black dark:text-white font-semibold border-b-2 border-[#166534] dark:border-[#86EFAC]"
                  : "text-black dark:text-[#C4CEC8] hover:text-black dark:hover:text-white"
              }`}
            >
              Cooperatives
            </button>
            <button
              type="button"
              onClick={() => navigateToHash("beneficiaries")}
              className={`text-[13.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors py-1.5 ${
                activeView === "beneficiaries"
                  ? "text-black dark:text-white font-semibold border-b-2 border-[#166534] dark:border-[#86EFAC]"
                  : "text-black dark:text-[#C4CEC8] hover:text-black dark:hover:text-white"
              }`}
            >
              Beneficiaries
            </button>
            <Link
              href="/gallery"
              prefetch={false}
              className="text-[13.5px] font-medium text-black dark:text-[#C4CEC8] hover:text-black dark:hover:text-white whitespace-nowrap shrink-0 py-1.5 transition-colors"
            >
              Gallery
            </Link>
            <button
              type="button"
              onClick={() => navigateToHash("impact")}
              className={`text-[13.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors py-1.5 ${
                activeView === "impact"
                  ? "text-black dark:text-white font-semibold border-b-2 border-[#166534] dark:border-[#86EFAC]"
                  : "text-black dark:text-[#C4CEC8] hover:text-black dark:hover:text-white"
              }`}
            >
              Impact
            </button>
            <div className="flex items-center gap-2.5 pl-2">
              <ThemeToggle />
              <Link
                href="/partner"
                prefetch={false}
                className="text-[13px] font-semibold text-white bg-[#166534] hover:bg-[#14532D] px-4 py-2 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                Partner Portal
              </Link>
              <Link
                href="/login"
                prefetch={false}
                className="text-[13px] font-semibold text-black dark:text-white border border-[#D4DCD7] dark:border-[#34403A] bg-white dark:bg-[#1D2421] hover:border-[#166534] px-4 py-2 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                Staff Login
              </Link>
            </div>
          </nav>

          <div className="md:hidden flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              aria-label="Toggle menu"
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
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => {
                  navigateToHash("home");
                  setMobileOpen(false);
                }}
                className="text-left rounded-lg px-3.5 py-2.5 text-sm font-medium text-black dark:text-white hover:bg-black/5 dark:hover:bg-white/5"
              >
                Home
              </button>
              <Link
                href="/about"
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3.5 py-2.5 text-sm font-medium text-black dark:text-white hover:bg-black/5 dark:hover:bg-white/5"
              >
                About Us
              </Link>
              <button
                type="button"
                onClick={() => {
                  navigateToHash("cooperatives");
                  setMobileOpen(false);
                }}
                className="text-left rounded-lg px-3.5 py-2.5 text-sm font-medium text-black dark:text-white hover:bg-black/5 dark:hover:bg-white/5"
              >
                Cooperatives
              </button>
              <button
                type="button"
                onClick={() => {
                  navigateToHash("beneficiaries");
                  setMobileOpen(false);
                }}
                className="text-left rounded-lg px-3.5 py-2.5 text-sm font-medium text-black dark:text-white hover:bg-black/5 dark:hover:bg-white/5"
              >
                Beneficiaries
              </button>
              <Link
                href="/gallery"
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3.5 py-2.5 text-sm font-medium text-black dark:text-white hover:bg-black/5 dark:hover:bg-white/5"
              >
                Gallery
              </Link>
              <button
                type="button"
                onClick={() => {
                  navigateToHash("impact");
                  setMobileOpen(false);
                }}
                className="text-left rounded-lg px-3.5 py-2.5 text-sm font-medium text-black dark:text-white hover:bg-black/5 dark:hover:bg-white/5"
              >
                Impact
              </button>
              <Link
                href="/team"
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3.5 py-2.5 text-sm font-medium text-black dark:text-white hover:bg-black/5 dark:hover:bg-white/5"
              >
                Partners
              </Link>
              <Link
                href="/store"
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3.5 py-2.5 text-sm font-medium text-black dark:text-white hover:bg-black/5 dark:hover:bg-white/5"
              >
                Livestock Store
              </Link>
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
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* ══════════════════════════════════════════════
            HOME VIEW (Editorial Left-Fade Hero + Key Figures + Ecosystem)
            ══════════════════════════════════════════════ */}
        {activeView === "home" && (
          <>
            {/* 1. ATMOSPHERIC LEFT-FADE HERO SECTION */}
            <section className="relative overflow-hidden border-b border-[#E5EAE7] dark:border-[#2E3833] bg-white dark:bg-[#141917]">
              {/* Full-bleed Animated Field Photography & Video with Left-to-Right White/Dark Wash */}
              <HeroBackgroundSlideshow
                variant="hero"
                scrimMode="editorial-left"
                showControls
              />

              <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-7 py-11 sm:py-16 lg:py-18">
                <div className="max-w-xl space-y-4 animate-isoko-slide-up">
                  {/* Editorial Eyebrow with 3-Segment Accent Rule */}
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                      <span className="h-[3px] w-3 bg-[#00A1DE]" />
                      <span className="h-[3px] w-2.5 bg-[#FAD201]" />
                      <span className="h-[3px] w-3 bg-[#166534]" />
                    </span>
                    <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-black dark:text-[#A7F3D0]">
                      Pig Project Rwanda &middot; Rusororo Sector
                    </span>
                  </div>

                  {/* Crisp Solid Display Headline */}
                  <h1 className="font-isoko-display text-balance-safe text-3xl sm:text-4xl lg:text-[2.65rem] font-bold leading-[1.1] tracking-tight text-black dark:text-white">
                    {heroData.title}
                  </h1>

                  {/* Concise Lead Paragraph */}
                  <p className="max-w-lg text-sm sm:text-[15.5px] leading-[1.6] text-black dark:text-[#D1D8D3]">
                    {heroData.description}
                  </p>

                  {/* Primary Dual Action Buttons */}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => navigateToHash("cooperatives")}
                      className="inline-flex items-center justify-center gap-2 rounded-md bg-[#166534] hover:bg-[#14532D] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>Explore Cooperatives</span>
                    </button>
                    <Link
                      href="/partner"
                      prefetch={false}
                      className="inline-flex items-center justify-center gap-2 rounded-md border border-[#D4DCD7] dark:border-[#34403A] bg-white dark:bg-[#1D2421] hover:bg-[#F3F6F4] dark:hover:bg-[#252E2A] px-5 py-2.5 text-xs sm:text-sm font-semibold text-black dark:text-white shadow-xs transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Donate or Partner</span>
                    </Link>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. CLEAN BREADCRUMB & QUICK ACCESS STRIP */}
            <div className="border-b border-[#E5EAE7] dark:border-[#2E3833] bg-white dark:bg-[#141917]">
              <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs sm:text-[13px] sm:px-7">
                <div className="flex items-center gap-2">
                  <span className="text-black dark:text-[#A9B5AE]">Home</span>
                  <span className="text-black dark:text-[#5A6760]" aria-hidden="true">
                    /
                  </span>
                  <span className="font-semibold text-black dark:text-white">
                    Revolving Livestock Model
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-black dark:text-[#C4CEC8]">
                  <button
                    type="button"
                    onClick={() => navigateToHash("impact")}
                    className="hover:underline transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Impact Map
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateToHash("beneficiaries")}
                    className="hover:underline transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Beneficiary Registry
                  </button>
                  <Link
                    href="/gallery"
                    prefetch={false}
                    className="hover:underline transition-colors whitespace-nowrap"
                  >
                    Field Gallery
                  </Link>
                </div>
              </div>
            </div>

            {/* 3. WARM IVORY KEY FIGURES SECTION (Unified Divided White Card) */}
            <section className="border-b border-[#E5E3D8] dark:border-[#2E3833] bg-[#F7F5EE] dark:bg-[#181E1B] py-7 sm:py-9">
              <div className="mx-auto max-w-[1280px] px-5 sm:px-7">
                <div className="mb-3 text-[10.5px] font-bold uppercase tracking-[0.18em] text-black dark:text-[#86EFAC]">
                  Key Figures &middot; Verified Gasabo Operations
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#EAE8DF] dark:divide-[#2E3833] overflow-hidden rounded-xl border border-[#E2E0D6] dark:border-[#303A35] bg-white dark:bg-[#1D2421] shadow-xs">
                  {[
                    {
                      label: "Families supported across Gasabo District",
                      value: totalBeneficiaries.toLocaleString(),
                      source: "Beneficiary Registry",
                      onClick: () => navigateToHash("beneficiaries"),
                      greenRule: true,
                    },
                    {
                      label: "Vaccinated starter pigs placed with households",
                      value: totalPigsDistributed.toLocaleString(),
                      source: "Allocation Tracker",
                      onClick: () => navigateToHash("distributed"),
                      greenRule: false,
                    },
                    {
                      label: "Weaned piglets returned to the revolving fund",
                      value: returnedPiglets.toLocaleString(),
                      source: "Returns Verification",
                      onClick: () => navigateToHash("returned"),
                      greenRule: true,
                    },
                    {
                      label: "Active village cooperatives collaborating",
                      value: cooperatives.length.toLocaleString(),
                      source: "Cooperative Directory",
                      onClick: () => navigateToHash("cooperatives"),
                      greenRule: false,
                    },
                  ].map((item) => (
                    <button
                      key={item.source}
                      type="button"
                      onClick={item.onClick}
                      className="group flex flex-col items-start justify-between p-5 text-left transition-colors hover:bg-[#FAFBF9] dark:hover:bg-[#232B27] cursor-pointer"
                    >
                      <div>
                        <span
                          aria-hidden="true"
                          className={`block h-[2.5px] w-7 mb-2.5 ${
                            item.greenRule
                              ? "bg-[#166534] dark:bg-[#86EFAC]"
                              : "bg-black dark:bg-[#D1D8D3]"
                          }`}
                        />
                        <div className="font-isoko-display text-2xl sm:text-3xl font-bold tracking-tight text-black dark:text-white tabular-nums">
                          {item.value}
                        </div>
                        <p className="mt-1 text-xs leading-snug text-black dark:text-[#C4CEC8]">
                          {item.label}
                        </p>
                      </div>

                      <span className="mt-3 inline-block text-[11.5px] font-medium text-black dark:text-[#A7F3D0] underline decoration-black/40 dark:decoration-[#4D5E55] underline-offset-4 transition-colors">
                        {item.source}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* SECTION 3: EDITORIAL BRIEF & SIDEBAR DIRECTORY */}
            <section
              id="how-it-works"
              className="py-8 sm:py-12 bg-white dark:bg-[#141917] border-b border-[#E5EAE7] dark:border-[#2E3833]"
            >
              <div className="mx-auto max-w-[1280px] px-5 sm:px-7">
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_290px] xl:grid-cols-[1fr_310px] gap-10 lg:gap-12 items-start">
                  {/* LEFT MAIN EDITORIAL COLUMN */}
                  <div className="space-y-10 min-w-0">
                    {/* Clean Hairline Specification Rows */}
                    <div className="space-y-3">
                      <dl className="border-t border-b border-[#E5EAE7] dark:border-[#2E3833] divide-y divide-[#E5EAE7] dark:divide-[#2E3833] text-sm">
                        <div className="grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-1 sm:gap-6 py-3.5">
                          <dt className="font-semibold text-black dark:text-white">
                            Starter livestock
                          </dt>
                          <dd className="text-black dark:text-[#D1D8D3] leading-relaxed">
                            Each selected family receives one vaccinated starter pig alongside cooperative onboarding and housing guidance.
                          </dd>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-1 sm:gap-6 py-3.5">
                          <dt className="font-semibold text-black dark:text-white">
                            Revolving return
                          </dt>
                          <dd className="text-black dark:text-[#D1D8D3] leading-relaxed">
                            After farrowing, each family returns two healthy weaned piglets to the revolving fund while retaining full ownership of their sow.
                          </dd>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-1 sm:gap-6 py-3.5">
                          <dt className="font-semibold text-black dark:text-white">
                            Veterinary oversight
                          </dt>
                          <dd className="text-black dark:text-[#D1D8D3] leading-relaxed">
                            Cooperative leaders and veterinary technicians monitor herd health, follow-up visits, and household pass-on transfers.
                          </dd>
                        </div>
                      </dl>
                      <p className="text-xs text-black dark:text-[#A9B5AE]">
                        Operations source: Pig Project Rwanda Field Registry &middot; Gasabo District &amp; Rusororo Sector Cooperatives
                      </p>
                    </div>

                    {/* 4-Picture Field Gallery Highlights in One Full-Width Square */}
                    <div className="space-y-4 pt-2">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="h-[2.5px] w-6 bg-[#166534] dark:bg-[#86EFAC]" aria-hidden="true" />
                          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-black dark:text-[#86EFAC]">
                            From Our Gallery
                          </span>
                        </div>
                        <Link
                          href="/gallery"
                          prefetch={false}
                          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-black dark:text-[#86EFAC] hover:underline whitespace-nowrap"
                        >
                          <span>View all gallery photos</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>

                      <div className="w-full aspect-square overflow-hidden rounded-xl border border-[#DDE3DF] dark:border-[#303A35] bg-white dark:bg-[#1D2421] p-2.5 shadow-xs">
                        <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-2.5">
                          {featuredGalleryPhotos.slice(0, 4).map((photo) => (
                            <Link
                              key={photo.id || photo.imageUrl}
                              href="/gallery"
                              prefetch={false}
                              className="group relative h-full w-full overflow-hidden rounded-lg bg-[#ECEFEF] dark:bg-[#252E2A]"
                            >
                              <SafePublicImage
                                src={photo.imageUrl}
                                alt={photo.title || "Pig Project Rwanda gallery photograph"}
                                fallbackLabel={photo.title || "Field photo"}
                                className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                                fallbackClassName="h-full w-full border-0 rounded-none"
                              />
                              <div className="pointer-events-none absolute inset-x-0 bottom-0 border-t border-black/10 bg-white/92 backdrop-blur-xs px-3 py-2.5 sm:px-4 sm:py-3">
                                <div className="truncate text-xs sm:text-sm font-semibold text-black">
                                  {photo.title || "Field Operations"}
                                </div>
                                <div className="truncate text-[10.5px] sm:text-xs text-black/85">
                                  {[photo.category, photo.location].filter(Boolean).join(" · ") || "Gasabo District"}
                                </div>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT RAIL DIRECTORY & RELATED PORTALS SIDEBAR */}
                  <aside className="space-y-6 lg:sticky lg:top-[84px]">
                    {/* Card 1: Program Directory */}
                    <div className="border border-[#DDE3DF] dark:border-[#303A35] border-t-2 border-t-black dark:border-t-[#86EFAC] bg-white dark:bg-[#1D2421] p-5">
                      <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-black dark:text-white mb-3">
                        Program Directory
                      </h3>
                      <nav aria-label="Program directory links" className="flex flex-col text-[13.5px]">
                        <button
                          type="button"
                          onClick={() => navigateToHash("how-it-works")}
                          className="text-left px-3 py-2 rounded bg-[#EFF4F1] dark:bg-[#252E2A] font-semibold text-black dark:text-white cursor-pointer"
                        >
                          Program Overview
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateToHash("cooperatives")}
                          className="text-left px-3 py-2 rounded text-black dark:text-[#C4CEC8] hover:bg-[#F7F9F8] dark:hover:bg-[#252E2A] transition-colors cursor-pointer"
                        >
                          Active Cooperatives ({cooperatives.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateToHash("beneficiaries")}
                          className="text-left px-3 py-2 rounded text-black dark:text-[#C4CEC8] hover:bg-[#F7F9F8] dark:hover:bg-[#252E2A] transition-colors cursor-pointer"
                        >
                          Beneficiary Registry
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateToHash("impact")}
                          className="text-left px-3 py-2 rounded text-black dark:text-[#C4CEC8] hover:bg-[#F7F9F8] dark:hover:bg-[#252E2A] transition-colors cursor-pointer"
                        >
                          Impact Map &amp; Distribution
                        </button>
                        <Link
                          href="/gallery"
                          prefetch={false}
                          className="px-3 py-2 rounded text-black dark:text-[#C4CEC8] hover:bg-[#F7F9F8] dark:hover:bg-[#252E2A] transition-colors"
                        >
                          Field Photo Gallery
                        </Link>
                        <Link
                          href="/about"
                          prefetch={false}
                          className="px-3 py-2 rounded text-black dark:text-[#C4CEC8] hover:bg-[#F7F9F8] dark:hover:bg-[#252E2A] transition-colors"
                        >
                          Our Vision &amp; Story
                        </Link>
                        <button
                          type="button"
                          onClick={() => navigateToHash("donate")}
                          className="text-left px-3 py-2 rounded text-black dark:text-[#C4CEC8] hover:bg-[#F7F9F8] dark:hover:bg-[#252E2A] transition-colors cursor-pointer"
                        >
                          Donate &amp; Support
                        </button>
                      </nav>

                      <div className="mt-4 pt-3 border-t border-[#EAEFEA] dark:border-[#2E3833]">
                        <button
                          type="button"
                          onClick={() => navigateToHash("cooperatives")}
                          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-black dark:text-[#86EFAC] hover:underline cursor-pointer"
                        >
                          <span>All cooperatives</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Card 2: Related Portals */}
                    <div className="border border-[#DDE3DF] dark:border-[#303A35] border-t-2 border-t-black dark:border-t-[#86EFAC] bg-white dark:bg-[#1D2421] p-5">
                      <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-black dark:text-white mb-4">
                        Related Portals
                      </h3>
                      <div className="space-y-4">
                        <Link
                          href="/partner"
                          prefetch={false}
                          className="block group"
                        >
                          <div className="text-[13.5px] font-semibold text-black dark:text-white group-hover:underline transition-colors">
                            Partner &amp; Investor Portal
                          </div>
                          <div className="text-xs text-black/85 dark:text-[#A9B5AE] mt-0.5">
                            Simulate RWF impact &amp; cooperative growth
                          </div>
                        </Link>
                        <Link
                          href="/store"
                          prefetch={false}
                          className="block group"
                        >
                          <div className="text-[13.5px] font-semibold text-black dark:text-white group-hover:underline transition-colors">
                            Livestock Marketplace
                          </div>
                          <div className="text-xs text-black/85 dark:text-[#A9B5AE] mt-0.5">
                            Browse available pigs and cooperative listings
                          </div>
                        </Link>
                        <Link
                          href="/login"
                          prefetch={false}
                          className="block group"
                        >
                          <div className="text-[13.5px] font-semibold text-black dark:text-white group-hover:underline transition-colors">
                            Staff Operations Login
                          </div>
                          <div className="text-xs text-black/85 dark:text-[#A9B5AE] mt-0.5">
                            Field veterinarians and program administrators
                          </div>
                        </Link>
                      </div>
                    </div>
                  </aside>
                </div>
              </div>
            </section>

          </>
        )}

        {/* ══════════════════════════════════════════════
            COOPERATIVES DIRECTORY VIEW (Preserved)
            ══════════════════════════════════════════════ */}
        {activeView === "cooperatives" && (
          <section className="isoko-page-white py-10 sm:py-14 bg-white dark:bg-[#141917]">
            <div className="mx-auto max-w-[1280px] px-5 sm:px-7">
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-black dark:text-[#86EFAC] mb-2">
                Discover
              </div>
              <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                <h1 className="font-isoko-display text-2xl sm:text-4xl font-bold text-black dark:text-white">
                  Cooperatives
                </h1>
                <p className="text-xs sm:text-sm text-black dark:text-[#D1D8D3] tabular-nums">
                  Showing {filteredCooperatives.length} of {cooperatives.length} cooperatives
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 mb-8">
                <input
                  type="search"
                  value={coopSearch}
                  onChange={(e) => setCoopSearch(e.target.value)}
                  placeholder="Search cooperative, village, district…"
                  className="flex-1 min-w-[220px] rounded-md border border-[#D4DCD7] dark:border-[#34403A] bg-white dark:bg-[#1D2421] px-4 py-2.5 text-sm text-black dark:text-white placeholder:text-black/50 outline-none focus:border-[#166534]"
                />
                <select
                  value={coopDistrictFilter}
                  onChange={(e) => {
                    setCoopDistrictFilter(e.target.value);
                    setCoopSectorFilter("");
                  }}
                  aria-label="Filter by district"
                  className="rounded-md border border-[#D4DCD7] dark:border-[#34403A] bg-white dark:bg-[#1D2421] px-4 py-2.5 text-sm text-black dark:text-white outline-none focus:border-[#166534]"
                >
                  <option value="">All districts</option>
                  {districtOptions.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <select
                  value={coopSectorFilter}
                  onChange={(e) => setCoopSectorFilter(e.target.value)}
                  aria-label="Filter by sector"
                  className="rounded-md border border-[#D4DCD7] dark:border-[#34403A] bg-white dark:bg-[#1D2421] px-4 py-2.5 text-sm text-black dark:text-white outline-none focus:border-[#166534]"
                >
                  <option value="">All sectors</option>
                  {sectorOptions.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              {filteredCooperatives.length === 0 ? (
                <p className="text-sm text-black dark:text-[#D1D8D3]">
                  No cooperatives match your search.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredCooperatives.map(renderCooperativeCard)}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════════
            COOPERATIVE PROFILE VIEW (Preserved)
            ══════════════════════════════════════════════ */}
        {activeView === "coop" && selectedCooperative && (
          <div className="isoko-site isoko-page-white isoko-dashboard-content isoko-page-enter bg-white dark:bg-[#141917] text-black dark:text-white">
            <CooperativeDetailView
              cooperative={selectedCooperative}
              beneficiaries={beneficiaries}
              onBack={() => navigateToHash("cooperatives")}
              onSelectBeneficiary={(benId) => navigateToHash(`ben-${benId}`)}
            />
          </div>
        )}

        {/* ══════════════════════════════════════════════
            BENEFICIARIES STATISTICS & VISUAL DRAWINGS VIEW
            ══════════════════════════════════════════════ */}
        {activeView === "beneficiaries" && (
          <section className="isoko-page-white py-14 sm:py-20 bg-white dark:bg-[#141917] text-black dark:text-white">
            <div className="mx-auto max-w-[1280px] px-5 sm:px-7">
              <BeneficiariesStatsView
                totalBeneficiaries={totalBeneficiaries}
                totalPigsDistributed={totalPigsDistributed}
                returnedPiglets={returnedPiglets}
                litterbornCount={litterbornCount}
                cooperatives={cooperatives}
                beneficiaries={beneficiaries}
                projectAreaSummaries={projectAreaSummaries}
                onSelectCooperative={(coopId) => navigateToHash(`coop-${coopId}`)}
              />
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════════
            IMPACT EXPLORER VIEW (Preserved)
            ══════════════════════════════════════════════ */}
        {activeView === "impact" && (
          <div className="isoko-site isoko-page-white isoko-dashboard-content isoko-page-enter bg-white dark:bg-[#141917] text-black dark:text-white">
            <RwandaImpactExplorer
              activeTab={impactTab}
              onChangeTab={(tab) => {
                setImpactTab(tab);
                const target =
                  tab === "distribution"
                    ? "distributed"
                    : tab === "returns"
                    ? "returned"
                    : "impact";
                if (typeof window !== "undefined") {
                  window.history.pushState(null, "", `#${target}`);
                }
              }}
              cooperatives={cooperatives}
              projectAreaSummaries={projectAreaSummaries}
              totalPigsDistributed={totalPigsDistributed}
              returnedPiglets={returnedPiglets}
              litterbornCount={litterbornCount}
              onSelectCooperative={(coopId) => navigateToHash(`coop-${coopId}`)}
            />
          </div>
        )}

        {/* ══════════════════════════════════════════════
            DONATE & PARTNER WITH US VIEW (Preserved)
            ══════════════════════════════════════════════ */}
        {activeView === "support" && (
          <div className="isoko-site isoko-dashboard-content isoko-page-enter bg-[#0B121E] text-[#F5F7FB]">
            <SupportSectionView
              paymentInfo={paymentInfo}
              onNavigateView={(hash) => navigateToHash(hash)}
            />
          </div>
        )}
      </main>

      <PublicFooter />
    </div>
  );
}

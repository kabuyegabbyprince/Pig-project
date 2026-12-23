"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Mail,
  MapPin,
  Megaphone,
  Menu,
  Phone,
  X,
} from "lucide-react";
import { GEBYIAN_WEBSITE_URL } from "@/lib/config";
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
import { RwandaImpactExplorer } from "@/components/public/RwandaImpactExplorer";
import { SupportSectionView } from "@/components/public/SupportSectionView";
import { IsokoReveal } from "@/components/public/IsokoScrollReveal";
import { IsokoRevolvingStory } from "@/components/public/IsokoRevolvingStory";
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

function normalizeImageKey(url: string): string {
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed);
    return `${parsed.origin}${decodeURIComponent(parsed.pathname)}`.toLowerCase();
  } catch {
    return decodeURIComponent(trimmed).toLowerCase();
  }
}

function joinLocationParts(...parts: Array<string | null | undefined>): string {
  return parts
    .map((p) => (p ?? "").trim())
    .filter(Boolean)
    .join(" · ");
}

export function HomePageClient(initialProps: HomePageClientProps) {
  const router = useRouter();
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

  // Interactive Landing Page States
  const [activeCellTab, setActiveCellTab] = useState<string>("ALL");
  const [focusedCoopId, setFocusedCoopId] = useState<string | null>(null);

  // Interactive client router state (hash-synced)
  const [activeView, setActiveView] = useState<PageView>("home");
  const [selectedCoopId, setSelectedCoopId] = useState<string | null>(null);
  const [impactTab, setImpactTab] = useState<"map" | "distribution" | "returns">("map");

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
          : "map"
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

  const handleActionHref = useCallback(
    (href: string) => {
      const trimmed = href.trim();
      if (!trimmed || trimmed.startsWith("#")) {
        navigateToHash(trimmed || "how-it-works");
        return;
      }
      if (trimmed.startsWith("/")) {
        router.push(trimmed);
        return;
      }
      window.location.assign(trimmed);
    },
    [navigateToHash, router]
  );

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
          h === "distributed" ? "distribution" : h === "returned" ? "returns" : "map"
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

  const ecosystemGalleryPhotos = useMemo<PublicGalleryCard[]>(() => {
    const unique: PublicGalleryCard[] = [];
    const seen = new Set<string>();
    const add = (card: PublicGalleryCard) => {
      const url = card.imageUrl?.trim();
      if (!url) return;
      const key = normalizeImageKey(url);
      if (seen.has(key)) return;
      seen.add(key);
      unique.push({ ...card, imageUrl: url });
    };

    add({
      id: "featured-pigs",
      title: "Tagged Starter Pigs Ready for Distribution",
      description: null,
      imageUrl: "/assets/aistudio/DONE._2_a7a4ec79.jpg",
      category: "Distribution",
      location: "Gasabo District",
    });
    add({
      id: "featured-community",
      title: "Cooperative Families Gathering",
      description: null,
      imageUrl: "/assets/aistudio/LYNARTSTUDIO_28_52219388.jpg",
      category: "Community",
      location: "Rusororo Sector",
    });
    add({
      id: "featured-fellowship",
      title: "Community Fellowship & Sharing",
      description: null,
      imageUrl: "/assets/aistudio/LYNARTSTUDIO._8_a86930a1.jpg",
      category: "Impact",
      location: "Rusororo Sector",
    });
    add({
      id: "featured-training",
      title: "Cooperative Leadership Workshop",
      description: null,
      imageUrl: "/assets/aistudio/LYNARTSTUDIO_24_0b71f65e.jpg",
      category: "Training",
      location: "Gasabo District",
    });

    for (const p of storagePhotos) {
      add(p);
    }
    for (const g of galleryItems) {
      add(g);
    }

    return unique;
  }, [galleryItems, storagePhotos]);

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

  const cooperativeCells = useMemo(() => {
    const cells = new Set<string>();
    for (const c of cooperatives) {
      if (c.cell?.trim()) cells.add(c.cell.trim());
    }
    return Array.from(cells);
  }, [cooperatives]);

  const homeExplorerCooperatives = useMemo(() => {
    if (activeCellTab === "ALL") return cooperatives.slice(0, 6);
    return cooperatives.filter((c) => c.cell?.trim() === activeCellTab).slice(0, 6);
  }, [cooperatives, activeCellTab]);

  const activeExplorerCoop = useMemo(() => {
    if (homeExplorerCooperatives.length === 0) return cooperatives[0] ?? null;
    return (
      homeExplorerCooperatives.find((c) => c.id === focusedCoopId) ??
      homeExplorerCooperatives[0]
    );
  }, [homeExplorerCooperatives, focusedCoopId, cooperatives]);

  const tickerItems = useMemo(() => {
    const base = [
      {
        label: `${totalBeneficiaries.toLocaleString()} families registered across Gasabo District`,
        action: () => navigateToHash("beneficiaries"),
      },
      {
        label: `${cooperatives.length} active community cooperatives collaborating`,
        action: () => navigateToHash("cooperatives"),
      },
      {
        label: `${totalPigsDistributed.toLocaleString()} starter pigs placed & ${returnedPiglets.toLocaleString()} piglets returned`,
        action: () => navigateToHash("impact"),
      },
      {
        label: "Partner Portal open — simulate revolving impact in RWF (150,000 RWF / pig)",
        action: () => router.push("/partner"),
      },
      ...cooperatives.slice(0, 6).map((c) => ({
        label: `${c.name}${c.cell ? ` · ${c.cell} Cell` : ""}`,
        action: () => navigateToHash(`coop-${c.id}`),
      })),
    ];
    return base;
  }, [totalBeneficiaries, cooperatives, totalPigsDistributed, returnedPiglets, navigateToHash, router]);



  const renderCooperativeCard = (coop: PublicCooperativeSummary) => {
    const loc = joinLocationParts(coop.district, coop.sector, coop.cell);
    return (
      <button
        key={coop.id}
        type="button"
        onClick={() => navigateToHash(`coop-${coop.id}`)}
        className="group rounded-2xl border border-[#253752] bg-[#101A2B] overflow-hidden text-left flex flex-col justify-between isoko-hover-lift cursor-pointer"
      >
        <div className="w-full">
          <div className="h-[168px] w-full relative overflow-hidden bg-[#162338]">
            <SafePublicImage
              src={coop.photoUrl}
              alt={coop.name}
              fallbackLabel={coop.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              fallbackClassName="h-full w-full border-0 rounded-none"
            />
          </div>
          <div className="p-5">
            <h3 className="font-isoko-display text-xl font-bold text-[#F5F7FB] group-hover:text-[#F68211] transition-colors">
              {coop.name}
            </h3>
            <p className="mt-1 mb-4 text-sm text-[#9BAAC0]">
              {loc || "Location recorded in operations"}
            </p>
            <div className="flex justify-between border-t border-[#253752] pt-3 text-xs text-[#9BAAC0] tabular-nums">
              <span>
                <b className="block text-base font-bold text-[#F5F7FB]">{coop.memberCount}</b>
                Members
              </span>
              <span>
                <b className="block text-base font-bold text-[#F5F7FB]">{coop.pigsReceived}</b>
                Received
              </span>
              <span>
                <b className="block text-base font-bold text-[#FFB347]">{coop.pigsReturned}</b>
                Returned
              </span>
            </div>
          </div>
        </div>
      </button>
    );
  };

  // Split Hero headline so final 2 words get Isoko red gradient treatment cleanly
  const heroTitleWords = heroData.title.trim().split(/\s+/);
  const heroLead =
    heroTitleWords.length > 2
      ? heroTitleWords.slice(0, heroTitleWords.length - 2).join(" ")
      : heroData.title;
  const heroEm =
    heroTitleWords.length > 2 ? heroTitleWords.slice(-2).join(" ") : "";

  return (
    <div className="isoko-site min-h-screen flex flex-col bg-[#0B121E] text-[#F5F7FB]">
      {/* ══════════════════════════════════════════════
          1. STICKY DARK GLASS HEADER (isokogroups.com style)
          ══════════════════════════════════════════════ */}
      <header className="sticky top-0 z-50 border-b border-[#253752] bg-[#0B121E]/85 backdrop-blur-md">
        <div className="mx-auto flex h-[64px] max-w-[1280px] items-center justify-between gap-6 px-5 sm:px-7">
          <button
            type="button"
            onClick={() => navigateToHash("home")}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer text-left group"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/pplog-.png"
              alt="Pig Project Rwanda"
              className="h-8 w-8 rounded-full bg-white p-0.5 object-contain transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6"
            />
            <span className="font-isoko-display text-[17px] sm:text-[19px] font-bold tracking-tight text-[#F5F7FB] whitespace-nowrap shrink-0">
              PIG PROJECT <span className="text-[#F68211]">RWANDA</span>
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-5" aria-label="Main navigation">
            <button
              type="button"
              onClick={() => navigateToHash("home")}
              className={`text-[14px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors py-1 ${
                activeView === "home"
                  ? "text-[#F68211]"
                  : "text-[#9BAAC0] hover:text-[#F5F7FB]"
              }`}
            >
              Home
            </button>
            <Link
              href="/about"
              prefetch={false}
              className="text-[14px] font-medium text-[#9BAAC0] hover:text-[#F5F7FB] whitespace-nowrap shrink-0 py-1 transition-colors"
            >
              About Us
            </Link>
            <button
              type="button"
              onClick={() => navigateToHash("cooperatives")}
              className={`text-[14px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors py-1 ${
                activeView === "cooperatives"
                  ? "text-[#F68211]"
                  : "text-[#9BAAC0] hover:text-[#F5F7FB]"
              }`}
            >
              Cooperatives
            </button>
            <button
              type="button"
              onClick={() => navigateToHash("beneficiaries")}
              className={`text-[14px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors py-1 ${
                activeView === "beneficiaries"
                  ? "text-[#F68211]"
                  : "text-[#9BAAC0] hover:text-[#F5F7FB]"
              }`}
            >
              Beneficiaries
            </button>
            <Link
              href="/gallery"
              prefetch={false}
              className="text-[14px] font-medium text-[#9BAAC0] hover:text-[#F5F7FB] whitespace-nowrap shrink-0 py-1 transition-colors"
            >
              Gallery
            </Link>
            <button
              type="button"
              onClick={() => navigateToHash("impact")}
              className={`text-[14px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors py-1 ${
                activeView === "impact"
                  ? "text-[#F68211]"
                  : "text-[#9BAAC0] hover:text-[#F5F7FB]"
              }`}
            >
              Impact
            </button>
            <div className="flex items-center gap-2.5 pl-2">
              <ThemeToggle />
              <Link
                href="/partner"
                prefetch={false}
                className="isoko-hover-glow text-[13px] font-bold text-[#0B121E] bg-[#F68211] hover:bg-[#DC6E06] px-4 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Partner Portal
              </Link>
              <Link
                href="/login"
                prefetch={false}
                className="text-[13px] font-semibold text-[#F5F7FB] border border-[#253752] bg-[#101A2B] hover:border-[#F68211] px-4 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0"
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
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#253752] bg-[#101A2B] text-[#F5F7FB]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-[#253752] bg-[#0B121E] px-5 py-4 shadow-2xl">
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => {
                  navigateToHash("home");
                  setMobileOpen(false);
                }}
                className="text-left rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#F5F7FB] hover:bg-[#1f1f1f]"
              >
                Home
              </button>
              <Link
                href="/about"
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#F5F7FB] hover:bg-[#1f1f1f]"
              >
                About Us
              </Link>
              <button
                type="button"
                onClick={() => {
                  navigateToHash("cooperatives");
                  setMobileOpen(false);
                }}
                className="text-left rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#F5F7FB] hover:bg-[#1f1f1f]"
              >
                Cooperatives
              </button>
              <button
                type="button"
                onClick={() => {
                  navigateToHash("beneficiaries");
                  setMobileOpen(false);
                }}
                className="text-left rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#F5F7FB] hover:bg-[#1f1f1f]"
              >
                Beneficiaries
              </button>
              <Link
                href="/gallery"
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#F5F7FB] hover:bg-[#1f1f1f]"
              >
                Gallery
              </Link>
              <button
                type="button"
                onClick={() => {
                  navigateToHash("impact");
                  setMobileOpen(false);
                }}
                className="text-left rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#F5F7FB] hover:bg-[#1f1f1f]"
              >
                Impact
              </button>
              <Link
                href="/team"
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#F5F7FB] hover:bg-[#1f1f1f]"
              >
                Partners
              </Link>
              <Link
                href="/store"
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#F5F7FB] hover:bg-[#1f1f1f]"
              >
                Livestock Store
              </Link>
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
            </div>
          </div>
        )}
      </header>

      {/* ══════════════════════════════════════════════
          2. LIVE UPDATES TICKER BAR (isokogroups.com .intake-ticker)
          ══════════════════════════════════════════════ */}
      {activeView === "home" && (
        <section
          aria-label="Live program updates"
          className="intake-ticker relative border-b border-white/10 bg-[#081426] text-white"
        >
          <div className="flex items-stretch">
            <div className="flex shrink-0 items-center gap-2 bg-[#FFB347] px-3 py-2 text-xs font-extrabold uppercase tracking-wider text-[#1f160a] sm:px-5">
              <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Live Updates</span>
              <span className="sm:hidden">Live</span>
            </div>
            <div className="flex-1 overflow-hidden flex items-center">
              <div className="intake-ticker-track">
                {[0, 1].map((dup) => (
                  <div
                    key={dup}
                    aria-hidden={dup === 1 ? true : undefined}
                    className="flex items-center gap-8 pr-8 py-2 text-xs sm:text-sm font-medium text-white/90"
                  >
                    {tickerItems.map((item, idx) => (
                      <button
                        key={`${dup}-${idx}`}
                        type="button"
                        onClick={item.action}
                        className="inline-flex items-center gap-2 whitespace-nowrap hover:text-[#FFB347] transition-colors cursor-pointer"
                      >
                        <span className="text-[#F68211]" aria-hidden="true">
                          &bull;
                        </span>
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <main className="flex-1">
        {/* ══════════════════════════════════════════════
            HOME VIEW (Exact Isoko Group Design & Animations)
            ══════════════════════════════════════════════ */}
        {activeView === "home" && (
          <>
            {/* HERO SECTION */}
            <section className="keep-dark relative overflow-hidden border-b border-[#253752] bg-[#0B121E]">
              {/* Animated Rotating Ken Burns Background Photos (User Field Photography) */}
              <HeroBackgroundSlideshow variant="hero" showControls />

              <div className="mx-auto max-w-[1280px] px-5 sm:px-7 relative z-10 py-16 pb-20 sm:py-24 sm:pb-24 lg:py-28 lg:pb-28">
                {/* Centered Full-Bleed Hero Copy over Animated Background Video & Photos */}
                <div className="mx-auto max-w-3xl text-center space-y-6 animate-isoko-slide-up drop-shadow-[0_3px_20px_rgba(0,0,0,0.82)]">
                  <span className="inline-block text-xs font-bold uppercase tracking-[0.22em] text-[#FFB347]">
                    Gasabo District &middot; Rusororo Sector, Rwanda
                  </span>

                  <h1 className="font-isoko-display text-balance-safe text-[2.5rem] sm:text-5xl lg:text-[4.1rem] font-bold leading-[1.08] text-white">
                    {heroLead}{" "}
                    {heroEm && (
                      <span className="isoko-text-gradient">{heroEm}</span>
                    )}
                  </h1>

                  <p className="mx-auto max-w-2xl text-base sm:text-lg leading-relaxed text-[#F0F4FA]">
                    {heroData.description}
                  </p>
                  <p className="mx-auto max-w-xl text-sm sm:text-base leading-relaxed text-[#DCE5F2]">
                    One household receives one vaccinated starter pig. As it thrives, two piglets pass onward to neighboring families—multiplying sustainable food security across Rwanda.
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <Link
                      href="/partner"
                      prefetch={false}
                      className="isoko-hover-glow inline-flex items-center gap-2 rounded-lg bg-[#F68211] hover:bg-[#DC6E06] px-7 py-3.5 text-sm font-bold text-[#0B121E] whitespace-nowrap shrink-0"
                    >
                      <span>Donate or Partner</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => navigateToHash("cooperatives")}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#253752] bg-[#101A2B]/85 hover:border-[#F68211] px-7 py-3.5 text-sm font-semibold text-[#F5F7FB] backdrop-blur-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>Explore Cooperatives</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-2 text-xs sm:text-sm font-medium text-[#E4ECF7]">
                    <button
                      type="button"
                      onClick={() => navigateToHash("impact")}
                      className="hover:text-[#F68211] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Discover our impact &rarr;
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateToHash("beneficiaries")}
                      className="hover:text-[#F68211] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Beneficiary registry &rarr;
                    </button>
                    {heroData.primaryButtonLink !== "#impact" &&
                      heroData.primaryButtonLink !== "#cooperatives" &&
                      heroData.primaryButtonLink !== "#donate" && (
                        <button
                          type="button"
                          onClick={() => handleActionHref(heroData.primaryButtonLink)}
                          className="hover:text-[#F68211] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {heroData.primaryButtonText} &rarr;
                        </button>
                      )}
                  </div>
                </div>
              </div>

              {/* Horizontal Impact Metrics Strip — Smoothly Scrolling Right */}
              <div className="relative z-10 pb-12 sm:pb-14">
                <div
                  className="ppr-stats-marquee-viewport"
                  aria-label="Live program impact metrics"
                >
                  <div className="ppr-stats-marquee-track pr-4">
                    {[0, 1].map((dup) => (
                      <div
                        key={dup}
                        aria-hidden={dup === 1 ? true : undefined}
                        className="flex flex-nowrap gap-4"
                      >
                        {[
                          {
                            label: "Families Supported",
                            value: totalBeneficiaries.toLocaleString(),
                            cta: "Explore registry",
                            onClick: () => navigateToHash("beneficiaries"),
                            highlight: false,
                          },
                          {
                            label: "Pigs Distributed",
                            value: totalPigsDistributed.toLocaleString(),
                            cta: "Track allocation",
                            onClick: () => navigateToHash("distributed"),
                            highlight: false,
                          },
                          {
                            label: "Piglets Returned",
                            value: returnedPiglets.toLocaleString(),
                            cta: "Verify returns",
                            onClick: () => navigateToHash("returned"),
                            highlight: true,
                          },
                          {
                            label: "Active Cooperatives",
                            value: cooperatives.length.toLocaleString(),
                            cta: "Open directory",
                            onClick: () => navigateToHash("cooperatives"),
                            highlight: false,
                          },
                        ].map((stat) => (
                          <button
                            key={`${dup}-${stat.label}`}
                            type="button"
                            tabIndex={dup === 1 ? -1 : undefined}
                            onClick={stat.onClick}
                            className="isoko-hover-lift group w-[275px] sm:w-[300px] shrink-0 rounded-2xl border border-[#253752] bg-[#101A2B]/90 backdrop-blur-sm p-5 sm:p-6 text-left cursor-pointer"
                          >
                            <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9BAAC0]">
                              {stat.label}
                            </span>
                            <div className="mt-2 flex items-baseline justify-between gap-2">
                              <span
                                className={`font-isoko-display text-3xl sm:text-4xl font-bold tabular-nums ${
                                  stat.highlight ? "text-[#FFB347]" : "text-[#F5F7FB]"
                                }`}
                              >
                                {stat.value}
                              </span>
                              <span className="text-xs font-semibold text-[#F68211] group-hover:translate-x-1 transition-transform whitespace-nowrap">
                                {stat.cta} &rarr;
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 2: EVERYTHING YOU NEED IN ONE ECOSYSTEM (exact isokogroups.com 4-col grid) */}
            <section className="pt-4 pb-5 sm:pt-5 sm:pb-6 bg-[#0B121E]">
              {/* Continuous Right-to-Left Moving Field Gallery Strip (Full-Width) */}
              <div className="mb-4 sm:mb-5 w-full">
                <div
                  className="ppr-gallery-marquee-viewport"
                  aria-label="Moving field photo gallery"
                >
                  <div className="ppr-gallery-marquee-track pr-5">
                    {[0, 1].map((dup) => (
                      <div
                        key={dup}
                        aria-hidden={dup === 1 ? true : undefined}
                        className="flex flex-nowrap gap-5"
                      >
                        {ecosystemGalleryPhotos.map((photo) => (
                          <Link
                            key={`${dup}-${photo.id || photo.imageUrl}`}
                            href="/gallery"
                            prefetch={false}
                            tabIndex={dup === 1 ? -1 : undefined}
                            className="group relative h-[310px] w-[380px] sm:h-[380px] sm:w-[520px] lg:h-[440px] lg:w-[620px] shrink-0 overflow-hidden rounded-2xl border border-[#253752] bg-[#101A2B] transition-all duration-300 hover:border-[#F68211] hover:shadow-[0_18px_44px_-10px_rgba(246,130,17,0.38)]"
                          >
                            <SafePublicImage
                              src={photo.imageUrl}
                              alt={photo.title || "Pig Project Rwanda field photograph"}
                              fallbackLabel={photo.title || "Field photo"}
                              className="h-full w-full object-cover object-[50%_30%] transition-transform duration-500 group-hover:scale-105"
                              fallbackClassName="h-full w-full border-0 rounded-none"
                            />
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B121E]/95 via-[#0B121E]/55 to-transparent p-5">
                              <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FFB347]">
                                {photo.location || photo.category || "Rwanda"}
                              </div>
                              <div className="mt-0.5 truncate text-base sm:text-lg font-semibold text-[#F5F7FB] group-hover:text-[#F68211] transition-colors">
                                {photo.title || "Field Operations"}
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mx-auto max-w-[1280px] px-5 sm:px-7">
                <IsokoReveal animation="fade-up" className="text-center max-w-3xl mx-auto mb-0 space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#F68211]">
                    Our Ecosystem
                  </span>
                  <h2 className="font-isoko-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F5F7FB]">
                    Everything You Need in{" "}
                    <span className="isoko-text-gradient">One Platform</span>
                  </h2>
                  <p className="text-sm sm:text-base text-[#9BAAC0] max-w-2xl mx-auto">
                    From cooperative livestock distribution to RWF impact simulation and marketplace orders—every program tool works together transparently.
                  </p>
                </IsokoReveal>
              </div>
            </section>

            {/* SECTION 3: ANIMATED REVOLVING STORY STAGE (modeled directly on isokogroups.com story-stage) */}
            <section id="how-it-works" className="py-10 sm:py-14 bg-[#111111] border-y border-[#253752]">
              <div className="mx-auto max-w-[1280px] px-5 sm:px-7 space-y-10">
                <IsokoReveal animation="fade-up" className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
                  <div className="space-y-2 max-w-2xl">
                    <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#F68211]">
                      How The Model Works
                    </span>
                    <h2 className="font-isoko-display text-3xl sm:text-4xl font-bold text-[#F5F7FB]">
                      From one starter pig{" "}
                      <span className="isoko-text-gradient">to a thriving village.</span>
                    </h2>
                  </div>
                  <p className="text-sm text-[#9BAAC0] max-w-md">
                    Every cycle multiplies automatically. Press pause or click any milestone to explore each stage of the revolving fund.
                  </p>
                </IsokoReveal>

                <IsokoReveal animation="zoom-in" delay={80}>
                  <IsokoRevolvingStory
                    totalBeneficiaries={totalBeneficiaries}
                    totalPigsDistributed={totalPigsDistributed}
                    returnedPiglets={returnedPiglets}
                    cooperativesCount={cooperatives.length}
                  />
                </IsokoReveal>
              </div>
            </section>

            {/* SECTION 5: INTERACTIVE COOPERATIVE EXPLORER */}
            <section
              id="cooperatives-spotlight"
              className="relative overflow-hidden border-y border-[#253752] bg-[#081426]/45 py-16 sm:py-24"
            >
              <div className="mx-auto max-w-[1280px] px-5 sm:px-7 space-y-10">
                <IsokoReveal animation="fade-up" className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-[0.22em] text-[#FFB347] mb-3">
                      Cooperative Operations
                    </span>
                    <h2 className="font-isoko-display text-balance-safe text-3xl sm:text-5xl font-bold text-[#F5F7FB]">
                      Find a cooperative{" "}
                      <span className="isoko-text-gradient">in your community.</span>
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigateToHash("cooperatives")}
                    className="inline-flex items-center gap-2 self-start lg:self-auto rounded-lg border border-[#253752] bg-[#101A2B] hover:border-[#F68211] px-5 py-2.5 text-sm font-semibold text-[#F5F7FB] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Explore all {cooperatives.length} cooperatives</span>
                    <ArrowRight className="h-4 w-4 text-[#F68211]" />
                  </button>
                </IsokoReveal>

                {cooperativeCells.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveCellTab("ALL");
                        setFocusedCoopId(null);
                      }}
                      className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        activeCellTab === "ALL"
                          ? "bg-[#F68211] text-[#0B121E]"
                          : "border border-[#253752] bg-[#101A2B] text-[#9BAAC0] hover:border-[#F68211] hover:text-white"
                      }`}
                    >
                      All Cells
                    </button>
                    {cooperativeCells.map((cell) => (
                      <button
                        key={cell}
                        type="button"
                        onClick={() => {
                          setActiveCellTab(cell);
                          setFocusedCoopId(null);
                        }}
                        className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          activeCellTab === cell
                            ? "bg-[#F68211] text-[#0B121E]"
                            : "border border-[#253752] bg-[#101A2B] text-[#9BAAC0] hover:border-[#F68211] hover:text-white"
                        }`}
                      >
                        {cell} Cell
                      </button>
                    ))}
                  </div>
                )}

                {homeExplorerCooperatives.length === 0 ? (
                  <div className="rounded-2xl border border-[#253752] bg-[#101A2B] p-8 text-center text-sm text-[#9BAAC0]">
                    No active cooperatives recorded for this cell yet.
                  </div>
                ) : (
                  <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
                    <IsokoReveal animation="fade-right" className="lg:col-span-6 divide-y divide-[#253752] border-t border-b border-[#253752]">
                      {homeExplorerCooperatives.map((coop, index) => {
                        const isSelected = activeExplorerCoop?.id === coop.id;
                        return (
                          <button
                            key={coop.id}
                            type="button"
                            onClick={() => setFocusedCoopId(coop.id)}
                            className={`flex w-full items-center justify-between gap-4 px-3 py-4 text-left transition-colors cursor-pointer ${
                              isSelected ? "bg-[#F68211]/12" : "hover:bg-white/[0.04]"
                            }`}
                          >
                            <div className="flex items-baseline gap-4 min-w-0">
                              <span
                                className={`font-isoko-display text-sm font-bold tabular-nums shrink-0 ${
                                  isSelected ? "text-[#F68211]" : "text-[#FFB347]"
                                }`}
                              >
                                {String(index + 1).padStart(2, "0")}
                              </span>
                              <div className="min-w-0">
                                <div className="truncate text-base font-semibold text-[#F5F7FB]">
                                  {coop.name}
                                </div>
                                <div className="truncate text-xs text-[#9BAAC0]">
                                  {joinLocationParts(coop.cell, coop.sector, coop.district)}
                                </div>
                              </div>
                            </div>
                            <span className="shrink-0 text-xs font-semibold text-[#FFB347] tabular-nums">
                              {coop.memberCount} Members
                            </span>
                          </button>
                        );
                      })}
                    </IsokoReveal>

                    {activeExplorerCoop && (
                      <IsokoReveal animation="fade-left" className="lg:col-span-6">
                        <div className="rounded-2xl border border-[#253752] bg-[#101A2B] overflow-hidden shadow-2xl">
                          <div className="h-52 w-full overflow-hidden bg-[#162338]">
                            <SafePublicImage
                              src={activeExplorerCoop.photoUrl}
                              alt={activeExplorerCoop.name}
                              fallbackLabel={activeExplorerCoop.name}
                              className="h-full w-full object-cover"
                              fallbackClassName="h-full w-full border-0 rounded-none"
                            />
                          </div>
                          <div className="p-6 sm:p-8 space-y-5">
                            <div>
                              <div className="text-xs font-bold uppercase tracking-wider text-[#F68211]">
                                {joinLocationParts(
                                  activeExplorerCoop.district,
                                  activeExplorerCoop.sector,
                                  activeExplorerCoop.cell
                                ) || "Gasabo District · Rusororo Sector"}
                              </div>
                              <h3 className="mt-1 font-isoko-display text-2xl sm:text-3xl font-bold text-[#F5F7FB]">
                                {activeExplorerCoop.name}
                              </h3>
                            </div>

                            <div className="grid grid-cols-3 gap-4 border-t border-b border-[#253752] py-4 tabular-nums">
                              <div>
                                <div className="text-xs text-[#9BAAC0]">Members</div>
                                <div className="mt-0.5 font-isoko-display text-2xl font-bold text-[#F5F7FB]">
                                  {activeExplorerCoop.memberCount}
                                </div>
                              </div>
                              <div>
                                <div className="text-xs text-[#9BAAC0]">Pigs Received</div>
                                <div className="mt-0.5 font-isoko-display text-2xl font-bold text-[#F5F7FB]">
                                  {activeExplorerCoop.pigsReceived}
                                </div>
                              </div>
                              <div>
                                <div className="text-xs text-[#9BAAC0]">Piglets Returned</div>
                                <div className="mt-0.5 font-isoko-display text-2xl font-bold text-[#FFB347]">
                                  {activeExplorerCoop.pigsReturned}
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-3">
                              <button
                                type="button"
                                onClick={() => navigateToHash(`coop-${activeExplorerCoop.id}`)}
                                className="isoko-hover-glow inline-flex items-center gap-2 rounded-lg bg-[#F68211] hover:bg-[#DC6E06] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#0B121E] cursor-pointer whitespace-nowrap"
                              >
                                <span>Inspect Roster &amp; Metrics</span>
                                <ArrowRight className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => navigateToHash("impact")}
                                className="inline-flex items-center gap-2 rounded-lg border border-[#253752] bg-[#0B121E] hover:border-[#F68211] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#F5F7FB] transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <span>View Map Impact</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </IsokoReveal>
                    )}
                  </div>
                )}
              </div>
            </section>

          </>
        )}

        {/* ══════════════════════════════════════════════
            COOPERATIVES DIRECTORY VIEW (Preserved)
            ══════════════════════════════════════════════ */}
        {activeView === "cooperatives" && (
          <section className="py-14 sm:py-20 bg-[#0B121E]">
            <div className="mx-auto max-w-[1280px] px-5 sm:px-7">
              <div className="text-xs font-bold uppercase tracking-[0.22em] text-[#F68211] mb-2">
                Discover
              </div>
              <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                <h1 className="font-isoko-display text-3xl sm:text-5xl font-bold text-[#F5F7FB]">
                  Cooperatives
                </h1>
                <p className="text-sm text-[#9BAAC0] tabular-nums">
                  Showing {filteredCooperatives.length} of {cooperatives.length} cooperatives
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 mb-8">
                <input
                  type="search"
                  value={coopSearch}
                  onChange={(e) => setCoopSearch(e.target.value)}
                  placeholder="Search cooperative, village, district…"
                  className="flex-1 min-w-[220px] rounded-xl border border-[#253752] bg-[#101A2B] px-4 py-3 text-sm text-[#F5F7FB] placeholder:text-[#6B7D96] outline-none focus:border-[#F68211]"
                />
                <select
                  value={coopDistrictFilter}
                  onChange={(e) => {
                    setCoopDistrictFilter(e.target.value);
                    setCoopSectorFilter("");
                  }}
                  aria-label="Filter by district"
                  className="rounded-xl border border-[#253752] bg-[#101A2B] px-4 py-3 text-sm text-[#F5F7FB] outline-none focus:border-[#F68211]"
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
                  className="rounded-xl border border-[#253752] bg-[#101A2B] px-4 py-3 text-sm text-[#F5F7FB] outline-none focus:border-[#F68211]"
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
                <p className="text-sm text-[#9BAAC0]">No cooperatives match your search.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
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
          <div className="isoko-site isoko-dashboard-content isoko-page-enter bg-[#0B121E] text-[#F5F7FB]">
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
          <section className="py-14 sm:py-20 bg-[#0B121E]">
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
          <div className="isoko-site isoko-dashboard-content isoko-page-enter bg-[#0B121E] text-[#F5F7FB]">
            <RwandaImpactExplorer
              activeTab={impactTab}
              onChangeTab={(tab) => {
                const target =
                  tab === "distribution"
                    ? "distributed"
                    : tab === "returns"
                    ? "returned"
                    : "impact";
                navigateToHash(target);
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

      {/* ══════════════════════════════════════════════
          DARK ISOKO GROUP FOOTER
          ══════════════════════════════════════════════ */}
      <footer className="relative overflow-hidden border-t border-[#253752] bg-[#0B121E] text-[#F5F7FB]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-0 h-72 w-72 rounded-full bg-[#F68211]/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-12 h-64 w-64 rounded-full bg-[#081426]/60 blur-3xl"
        />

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
                <button
                  type="button"
                  onClick={() => navigateToHash("donate")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#253752] bg-[#101A2B] hover:border-[#F68211] px-4 py-2 text-xs sm:text-sm font-semibold text-[#F5F7FB] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Donate Now</span>
                </button>
              </div>
            </div>
          </div>
        </div>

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

        <div className="mx-auto max-w-[1280px] px-5 sm:px-7 relative flex flex-wrap items-center justify-between gap-4 py-8 text-xs text-[#9BAAC0]">
          <span>
            &copy; {new Date().getFullYear()} Pig Project Rwanda &middot; Staff sign-in is a separate admin dashboard.
          </span>
          <div className="flex flex-wrap items-center gap-5 font-medium text-[#CFD9E8]">
            <Link href="/partner" prefetch={false} className="hover:text-[#F68211] transition-colors">
              Partner Portal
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
    </div>
  );
}

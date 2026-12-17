"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Menu,
  ShieldCheck,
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
import {
  ImageUnavailableCard,
  SafePublicImage,
} from "@/components/public/ImageUnavailableCard";
import { RwandaImpactExplorer } from "@/components/public/RwandaImpactExplorer";
import { SupportSectionView } from "@/components/public/SupportSectionView";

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
  const teamMembers = liveOverride?.teamMembers ?? initialProps.teamMembers;
  const galleryItems = liveOverride?.galleryItems ?? initialProps.galleryItems;
  const stories = useMemo(
    () => liveOverride?.stories ?? initialProps.stories ?? [],
    [liveOverride?.stories, initialProps.stories]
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
  const [selectedHeroIndex, setSelectedHeroIndex] = useState(0);
  const [failedHeroUrls, setFailedHeroUrls] = useState<Record<string, boolean>>({});
  const heroTrackRef = useRef<HTMLDivElement | null>(null);
  const isUserHoveringHeroRef = useRef<boolean>(false);
  const isProgrammaticScrollingRef = useRef<boolean>(false);

  // Interactive client router state (hash-synced)
  const [activeView, setActiveView] = useState<PageView>("home");
  const [selectedCoopId, setSelectedCoopId] = useState<string | null>(null);
  const [selectedBenId, setSelectedBenId] = useState<string | null>(null);
  const [impactTab, setImpactTab] = useState<"map" | "distribution" | "returns">("map");

  // Directory filters
  const [coopSearch, setCoopSearch] = useState("");
  const [coopDistrictFilter, setCoopDistrictFilter] = useState("");
  const [coopSectorFilter, setCoopSectorFilter] = useState("");
  const [benSearch, setBenSearch] = useState("");
  const [benCoopFilter, setBenCoopFilter] = useState("");

  const navigateToHash = useCallback((rawHash: string) => {
    const clean = rawHash.replace(/^#/, "") || "home";
    if (typeof window !== "undefined") {
      window.history.pushState(null, "", `#${clean}`);
    }

    if (clean.startsWith("coop-")) {
      const id = clean.slice(5);
      setSelectedCoopId(id);
      setActiveView("coop");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (clean.startsWith("ben-")) {
      const id = clean.slice(4);
      setSelectedBenId(id);
      setActiveView("ben");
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
      } else if (h.startsWith("ben-")) {
        setSelectedBenId(h.slice(4));
        setActiveView("ben");
      } else if (h === "cooperatives") {
        setActiveView("cooperatives");
      } else if (h === "beneficiaries") {
        setActiveView("beneficiaries");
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

  const heroStorageImages = useMemo<PublicGalleryCard[]>(() => {
    const unique: PublicGalleryCard[] = [];
    const seen = new Set<string>();

    const addUnique = (card: PublicGalleryCard) => {
      const url = card.imageUrl?.trim();
      if (!url) return;
      const key = normalizeImageKey(url);
      if (seen.has(key)) return;
      seen.add(key);
      unique.push({ ...card, imageUrl: url });
    };

    for (const photo of storagePhotos) {
      addUnique(photo);
    }
    for (const item of galleryItems) {
      addUnique(item);
    }
    if (heroData.imageUrl?.trim()) {
      addUnique({
        id: "hero-primary",
        title: heroData.imageAlt || "Pig Project Rwanda field operations",
        description: null,
        imageUrl: heroData.imageUrl.trim(),
        category: "Featured",
        location: "Rwanda",
      });
    }

    return unique;
  }, [galleryItems, heroData.imageAlt, heroData.imageUrl, storagePhotos]);

  const availableHeroImages = useMemo(
    () => heroStorageImages.filter((item) => !failedHeroUrls[item.imageUrl]),
    [heroStorageImages, failedHeroUrls]
  );

  const activeHeroPhotoIndex =
    availableHeroImages.length > 0
      ? Math.min(availableHeroImages.length - 1, Math.max(0, selectedHeroIndex))
      : 0;

  const activeHeroPhoto = availableHeroImages[activeHeroPhotoIndex] ?? null;

  const scrollToHeroIndex = useCallback(
    (newIdx: number) => {
      if (!heroTrackRef.current || availableHeroImages.length <= 0) return;
      const total = availableHeroImages.length;
      const clamped = ((newIdx % total) + total) % total;
      isProgrammaticScrollingRef.current = true;
      heroTrackRef.current.scrollTo({
        left: clamped * heroTrackRef.current.clientWidth,
        behavior: "smooth",
      });
      setSelectedHeroIndex(clamped);
      setTimeout(() => {
        isProgrammaticScrollingRef.current = false;
      }, 450);
    },
    [availableHeroImages.length]
  );

  // Smoothly cycle through all images as user scrolls down the page
  useEffect(() => {
    if (activeView !== "home" || availableHeroImages.length <= 1) return;

    const handleScroll = () => {
      if (isUserHoveringHeroRef.current || isProgrammaticScrollingRef.current || !heroTrackRef.current) return;
      const total = availableHeroImages.length;
      const scrollY = window.scrollY;
      const progress = Math.min(1, Math.max(0, scrollY / 420));
      const targetIdx = Math.min(total - 1, Math.floor(progress * total));
      if (targetIdx !== selectedHeroIndex) {
        heroTrackRef.current.scrollTo({
          left: targetIdx * heroTrackRef.current.clientWidth,
          behavior: "smooth",
        });
        setSelectedHeroIndex(targetIdx);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [activeView, availableHeroImages.length, selectedHeroIndex]);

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

  const filteredBeneficiaries = useMemo(() => {
    const q = benSearch.trim().toLowerCase();
    return beneficiaries.filter((b) => {
      if (benCoopFilter && b.cooperativeId !== benCoopFilter) return false;
      if (!q) return true;
      return `${b.fullName} ${b.village} ${b.district} ${b.cooperativeName ?? ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [beneficiaries, benCoopFilter, benSearch]);

  const selectedCooperative = useMemo(
    () => cooperatives.find((c) => c.id === selectedCoopId) ?? cooperatives[0] ?? null,
    [cooperatives, selectedCoopId]
  );

  const selectedBeneficiary = useMemo(
    () => beneficiaries.find((b) => b.id === selectedBenId) ?? beneficiaries[0] ?? null,
    [beneficiaries, selectedBenId]
  );

  const displayedStories = useMemo(() => {
    const seenIds = new Set<string>();
    const seenUrls = new Set<string>();
    const unique: PublicGalleryCard[] = [];
    for (const story of stories) {
      if (seenIds.has(story.id)) continue;
      const urlKey = story.imageUrl?.trim() ? normalizeImageKey(story.imageUrl) : "";
      if (urlKey && seenUrls.has(urlKey)) continue;
      seenIds.add(story.id);
      if (urlKey) seenUrls.add(urlKey);
      unique.push(story);
      if (unique.length >= 4) break;
    }
    return unique;
  }, [stories]);

  const uniqueTeamMembers = useMemo(() => {
    const seen = new Set<string>();
    return teamMembers.filter((partner) => {
      if (seen.has(partner.id)) return false;
      seen.add(partner.id);
      return true;
    });
  }, [teamMembers]);

  const navItems: Array<{ label: string; view: PageView; hash: string }> = [
    { label: "Home", view: "home", hash: "home" },
    { label: "Cooperatives", view: "cooperatives", hash: "cooperatives" },
    { label: "Beneficiaries", view: "beneficiaries", hash: "beneficiaries" },
    { label: "Impact", view: "impact", hash: "impact" },
  ];

  const renderCooperativeCard = (coop: PublicCooperativeSummary) => {
    const loc = joinLocationParts(coop.district, coop.sector);
    return (
      <button
        key={coop.id}
        type="button"
        onClick={() => navigateToHash(`coop-${coop.id}`)}
        className="ppr-card ppr-card-click flex flex-col justify-between"
      >
        <div>
          <div className="ppr-ph relative overflow-hidden !p-0 !bg-[#F2F4F7]">
            <SafePublicImage
              src={coop.photoUrl}
              alt={coop.name}
              fallbackLabel={coop.name}
              className="h-full w-full object-cover"
              fallbackClassName="h-full w-full border-0 rounded-none"
            />
          </div>
          <div className="ppr-b">
            <h3 className="ppr-display">{coop.name}</h3>
            <p className="ppr-card-sub">
              {loc || coop.cell || "Location recorded in operations"}
            </p>
            <div className="ppr-row tabular-nums">
              <span>
                <b>{coop.memberCount}</b>
                Members
              </span>
              <span>
                <b>{coop.pigsReceived}</b>
                Received
              </span>
              <span>
                <b>{coop.pigsReturned}</b>
                Returned
              </span>
            </div>
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="ppr-site min-h-screen flex flex-col">
      {/* ══════════════════════════════════════════════
          TOP NAVIGATION (Matching Provided Preview)
          ══════════════════════════════════════════════ */}
      <header className="ppr-nav">
        <div className="ppr-w ppr-nav-in">
          <button
            type="button"
            onClick={() => navigateToHash("home")}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer text-left"
          >
            <span className="inline-flex items-center justify-center rounded-lg bg-white p-1 border border-[#E2E8F0]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/pplog-.png"
                alt="Pig Project Rwanda"
                className="h-7 w-auto object-contain"
              />
            </span>
            <span className="ppr-display text-[18px] sm:text-[20px] text-[#101827] whitespace-nowrap">
              Pig Project Rwanda
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-5" aria-label="Main navigation">
            {navItems.map((item) => (
              <button
                key={item.hash}
                type="button"
                onClick={() => navigateToHash(item.hash)}
                className="text-[15px] text-[#556172] hover:text-[#101827] whitespace-nowrap cursor-pointer transition-colors py-1"
              >
                {item.label}
              </button>
            ))}
            <Link
              href="/gallery"
              prefetch={false}
              className="text-[15px] text-[#556172] hover:text-[#101827] whitespace-nowrap"
            >
              Gallery
            </Link>
            <Link
              href="/partner"
              prefetch={false}
              className="text-[14px] font-semibold text-[#101827] bg-[#FF8A00] hover:bg-[#E67600] px-3.5 py-1.5 rounded-lg shadow-xs transition-colors whitespace-nowrap"
            >
              Partner Portal
            </Link>
            <Link
              href="/login"
              prefetch={false}
              className="text-[14px] font-semibold text-[#101827] bg-[#FF8A00] hover:bg-[#E67600] px-3.5 py-1.5 rounded-lg shadow-xs transition-colors whitespace-nowrap"
            >
              Staff Login
            </Link>
          </nav>

          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#101827]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-[#E2E8F0] bg-white px-5 py-3">
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <button
                  key={item.hash}
                  type="button"
                  onClick={() => {
                    navigateToHash(item.hash);
                    setMobileOpen(false);
                  }}
                  className="text-left rounded-lg px-3 py-2 text-sm font-medium text-[#101827] hover:bg-[#F2F4F7]"
                >
                  {item.label}
                </button>
              ))}
              <Link
                href="/gallery"
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#101827] hover:bg-[#F2F4F7]"
              >
                Gallery
              </Link>
              <Link
                href="/team"
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#101827] hover:bg-[#F2F4F7]"
              >
                Partners
              </Link>
              <Link
                href="/store"
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#101827] hover:bg-[#F2F4F7]"
              >
                Livestock Store
              </Link>
              <Link
                href="/login"
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#556172] hover:bg-[#F2F4F7]"
              >
                Staff Login
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* ══════════════════════════════════════════════
            HOME VIEW (Exact Design Preview Structure)
            ══════════════════════════════════════════════ */}
        {activeView === "home" && (
          <>
            {/* Hero */}
            <section className="ppr-hero">
              <div className="ppr-w">
                <div className="ppr-hg">
                  <div>
                    <span className="ppr-pill">
                      <i />
                      Our mission
                    </span>
                    <h1 className="ppr-display text-balance">{heroData.title}</h1>
                    <p className="ppr-hero-p1">{heroData.description}</p>
                    <p className="ppr-hero-p2">
                      We give one family one pig. The family raises it and returns two, and
                      those pigs go to two new families. Every gift keeps the cycle going.
                    </p>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => navigateToHash("donate")}
                        className="ppr-btn ppr-btn-wh"
                      >
                        Donate Now
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateToHash("partner")}
                        className="ppr-btn ppr-btn-gd"
                      >
                        Partner With Us
                      </button>
                    </div>

                    <div className="ppr-hl">
                      <button
                        type="button"
                        onClick={() => navigateToHash("impact")}
                      >
                        Discover our impact &rarr;
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateToHash("cooperatives")}
                      >
                        Explore cooperatives &rarr;
                      </button>
                      {heroData.primaryButtonLink !== "#impact" &&
                        heroData.primaryButtonLink !== "#cooperatives" &&
                        heroData.primaryButtonLink !== "#donate" && (
                          <button
                            type="button"
                            onClick={() => handleActionHref(heroData.primaryButtonLink)}
                          >
                            {heroData.primaryButtonText} &rarr;
                          </button>
                        )}
                    </div>
                  </div>

                  {/* Right Selected Image — scrolling through all images with layered illusion */}
                  <div className="ppr-stage-deck relative">
                    <div
                      ref={heroTrackRef}
                      className="ppr-selected-stage group no-scrollbar"
                      onMouseEnter={() => {
                        isUserHoveringHeroRef.current = true;
                      }}
                      onMouseLeave={() => {
                        isUserHoveringHeroRef.current = false;
                      }}
                      onWheel={(e) => {
                        if (availableHeroImages.length <= 1 || !heroTrackRef.current) return;
                        // Directly scroll through all images via wheel or trackpad
                        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
                        if (Math.abs(delta) > 3) {
                          heroTrackRef.current.scrollBy({
                            left: delta * 1.5,
                            behavior: "auto",
                          });
                        }
                      }}
                      onScroll={() => {
                        if (!heroTrackRef.current || isProgrammaticScrollingRef.current) return;
                        const w = heroTrackRef.current.clientWidth || 1;
                        const idx = Math.min(
                          availableHeroImages.length - 1,
                          Math.max(0, Math.round(heroTrackRef.current.scrollLeft / w))
                        );
                        if (idx !== selectedHeroIndex) {
                          setSelectedHeroIndex(idx);
                        }
                      }}
                    >
                      {availableHeroImages.length > 0 ? (
                        availableHeroImages.map((photo) => (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            key={photo.id || photo.imageUrl}
                            src={photo.imageUrl}
                            alt={photo.title || heroData.imageAlt}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedHeroUrls((prev) => ({
                                ...prev,
                                [photo.imageUrl]: true,
                              }))
                            }
                            className="h-full w-full min-w-full shrink-0 snap-center object-cover select-none transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                          />
                        ))
                      ) : (
                        <ImageUnavailableCard
                          variant="dark"
                          className="h-full w-full min-w-full border-0 rounded-none shrink-0"
                          label="Field storage photograph"
                        />
                      )}
                    </div>

                    {/* Seamless layered edge blending and floating controls connected to background */}
                    <div className="pointer-events-none absolute inset-0 z-10 rounded-[20px] overflow-hidden">
                      <div className="absolute inset-0 shadow-[inset_0_0_40px_rgba(11,19,32,0.85)] ring-1 ring-inset ring-white/10 rounded-[20px]" />
                      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0B1320] via-[#0B1320]/60 to-transparent" />
                      <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#0B1320]/45 to-transparent" />
                      <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-[#0B1320]/35 to-transparent" />
                      <div className="absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#0B1320]/35 to-transparent" />

                      {/* Floating bottom badge and carousel controls */}
                      {availableHeroImages.length > 0 && (
                        <div className="absolute inset-x-3.5 bottom-3.5 flex items-center justify-between gap-3 pointer-events-auto">
                          <span className="min-w-0 truncate rounded-xl bg-[#0B1320]/85 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md border border-white/10 shadow-lg">
                            {activeHeroPhoto?.title || "Field Storage Photograph"}
                            {activeHeroPhoto?.location ? ` · ${activeHeroPhoto.location}` : ""}
                          </span>

                          {availableHeroImages.length > 1 && (
                            <span className="flex shrink-0 items-center gap-1.5">
                              <button
                                type="button"
                                aria-label="Previous storage photograph"
                                onClick={() => scrollToHeroIndex(activeHeroPhotoIndex - 1)}
                                className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B1320]/85 text-white border border-white/15 hover:border-[#FF8A00] hover:text-[#FF8A00] transition-colors cursor-pointer shadow-md backdrop-blur-md"
                              >
                                <ChevronLeft className="h-3.5 w-3.5" />
                              </button>
                              <span className="rounded-lg bg-[#0B1320]/85 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-[#FF8A00] border border-white/10 backdrop-blur-md shadow-md">
                                {activeHeroPhotoIndex + 1} / {availableHeroImages.length}
                              </span>
                              <button
                                type="button"
                                aria-label="Next storage photograph"
                                onClick={() => scrollToHeroIndex(activeHeroPhotoIndex + 1)}
                                className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B1320]/85 text-white border border-white/15 hover:border-[#FF8A00] hover:text-[#FF8A00] transition-colors cursor-pointer shadow-md backdrop-blur-md"
                              >
                                <ChevronRight className="h-3.5 w-3.5" />
                              </button>
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Overlapping 4-Column Stat Strip */}
            <div className="ppr-w">
              <div className="ppr-stats">
                <button type="button" onClick={() => navigateToHash("beneficiaries")}>
                  <b className="tabular-nums">{totalBeneficiaries.toLocaleString()}</b>
                  <span>Families Supported &rarr;</span>
                </button>
                <button type="button" onClick={() => navigateToHash("distributed")}>
                  <b className="tabular-nums">{totalPigsDistributed.toLocaleString()}</b>
                  <span>Pigs Distributed &rarr;</span>
                </button>
                <button type="button" onClick={() => navigateToHash("returned")}>
                  <b className="tabular-nums">{returnedPiglets.toLocaleString()}</b>
                  <span>Pigs Returned &rarr;</span>
                </button>
                <button type="button" onClick={() => navigateToHash("cooperatives")}>
                  <b className="tabular-nums">{cooperatives.length.toLocaleString()}</b>
                  <span>Cooperatives Supported &rarr;</span>
                </button>
              </div>
            </div>

            {/* How It Works */}
            <section id="how-it-works" className="ppr-section">
              <div className="ppr-w">
                <div className="ppr-eyebrow">How it works</div>
                <div className="ppr-head">
                  <h2 className="ppr-display">
                    One pig. Two returned. Many families helped.
                  </h2>
                </div>
                <div className="ppr-steps">
                  {[
                    {
                      title: "Receive",
                      text: "A vulnerable family receives one pig.",
                    },
                    {
                      title: "Raise",
                      text: "The family raises it with veterinary support.",
                    },
                    {
                      title: "Return two",
                      text: "The family returns two piglets to the cooperative.",
                    },
                    {
                      title: "Share",
                      text: "Returned pigs go to new families.",
                    },
                  ].map((step) => (
                    <div key={step.title} className="ppr-step">
                      <div className="ppr-step-num" />
                      <b>{step.title}</b>
                      <span>{step.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Where We Work (Cooperatives) */}
            <section className="ppr-section ppr-soft">
              <div className="ppr-w">
                <div className="ppr-head">
                  <div>
                    <div className="ppr-eyebrow">Our cooperatives</div>
                    <h2 className="ppr-display">Where we work</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateToHash("cooperatives")}
                    className="ppr-btn ppr-btn-outline"
                  >
                    Explore all cooperatives &rarr;
                  </button>
                </div>

                {cooperatives.length === 0 ? (
                  <div className="ppr-card p-8 text-center text-sm text-[#556172]">
                    No active cooperatives recorded in the database yet.
                  </div>
                ) : (
                  <div className="ppr-grid">
                    {cooperatives.slice(0, 3).map(renderCooperativeCard)}
                  </div>
                )}
              </div>
            </section>

            {/* Stories ("Families, in their own words") */}
            <section id="stories" className="ppr-section">
              <div className="ppr-w">
                <div className="ppr-head">
                  <div>
                    <div className="ppr-eyebrow">Stories</div>
                    <h2 className="ppr-display">Families, in their own words</h2>
                  </div>
                  <Link
                    href="/gallery"
                    prefetch={false}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#B85600] hover:text-[#101827]"
                  >
                    <span>View full gallery</span>
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>

                {displayedStories.length === 0 ? (
                  <div className="ppr-card p-8 text-center text-sm text-[#556172]">
                    Beneficiary stories will appear here as verified interviews are published.
                  </div>
                ) : (
                  <div className="ppr-story">
                    {displayedStories.map((story) => (
                      <div key={story.id} className="ppr-card">
                        <div className="ppr-ph relative overflow-hidden !p-0 !bg-[#F2F4F7]">
                          <SafePublicImage
                            src={story.imageUrl}
                            alt={story.title}
                            fallbackLabel={story.title}
                            className="h-full w-full object-cover"
                            fallbackClassName="h-full w-full border-0 rounded-none"
                          />
                        </div>
                        <div className="ppr-b flex flex-col justify-center">
                          <h3 className="ppr-display">{story.title}</h3>
                          <p className="mt-1.5 text-sm text-[#556172] leading-relaxed">
                            {story.location ? `${story.location}` : ""}
                            {story.location && story.description ? " · " : ""}
                            {story.description ? `“${story.description}”` : ""}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* CTA Banner */}
            <section className="ppr-w pb-[72px]">
              <div className="ppr-cta">
                <h2 className="ppr-display">Expand the revolving fund</h2>
                <p className="mx-auto my-3 max-w-[480px] text-slate-200">
                  Every pig placed strengthens household income and feeds neighbouring families across rural Rwanda.
                </p>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => navigateToHash("impact")}
                    className="ppr-btn ppr-btn-gd"
                  >
                    See Where We Work
                  </button>
                </div>
              </div>
            </section>

            {/* Partners Behind the Project (Existing DB TeamMember rows, rendered once without replication) */}
            {uniqueTeamMembers.length > 0 && (
              <section className="ppr-section ppr-soft border-t border-[#E2E8F0]">
                <div className="ppr-w">
                  <div className="ppr-head">
                    <div>
                      <div className="ppr-eyebrow">Trusted collaboration</div>
                      <h2 className="ppr-display">Partners behind the project</h2>
                    </div>
                    <Link
                      href="/team"
                      prefetch={false}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-[#B85600] hover:text-[#101827]"
                    >
                      <span>View all partners</span>
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {uniqueTeamMembers.map((partner) => (
                      <Link
                        key={partner.id}
                        href={`/team/${partner.id}`}
                        prefetch={false}
                        className="ppr-card p-3.5 hover:border-[#F68211]/60"
                      >
                        <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[#F2F4F7]">
                          <SafePublicImage
                            src={partner.photoUrl}
                            alt={partner.fullName}
                            fallbackLabel={partner.fullName}
                            className="h-full w-full object-cover"
                            fallbackClassName="h-full w-full border-0 rounded-none"
                          />
                        </div>
                        <h3 className="mt-3 truncate text-sm font-bold text-[#101827]">
                          {partner.fullName}
                        </h3>
                        <p className="truncate text-xs text-[#556172]">{partner.role}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </>
        )}

        {/* ══════════════════════════════════════════════
            COOPERATIVES DIRECTORY VIEW
            ══════════════════════════════════════════════ */}
        {activeView === "cooperatives" && (
          <section className="ppr-section">
            <div className="ppr-w">
              <div className="ppr-eyebrow">Discover</div>
              <div className="ppr-head">
                <h1 className="ppr-display">Cooperatives</h1>
                <p className="text-sm text-[#556172] tabular-nums">
                  Showing {filteredCooperatives.length} of {cooperatives.length} cooperatives
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 mb-6">
                <input
                  type="search"
                  value={coopSearch}
                  onChange={(e) => setCoopSearch(e.target.value)}
                  placeholder="Search cooperative, village, district…"
                  className="flex-1 min-w-[220px] rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm text-[#101827] outline-none focus:border-[#F68211]"
                />
                <select
                  value={coopDistrictFilter}
                  onChange={(e) => {
                    setCoopDistrictFilter(e.target.value);
                    setCoopSectorFilter("");
                  }}
                  aria-label="Filter by district"
                  className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm text-[#101827] outline-none focus:border-[#F68211]"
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
                  className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm text-[#101827] outline-none focus:border-[#F68211]"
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
                <p className="text-sm text-[#556172]">No cooperatives match your search.</p>
              ) : (
                <div className="ppr-grid">
                  {filteredCooperatives.map(renderCooperativeCard)}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════════
            COOPERATIVE PROFILE VIEW
            ══════════════════════════════════════════════ */}
        {activeView === "coop" && selectedCooperative && (
          <CooperativeDetailView
            cooperative={selectedCooperative}
            beneficiaries={beneficiaries}
            onBack={() => navigateToHash("cooperatives")}
            onSelectBeneficiary={(benId) => navigateToHash(`ben-${benId}`)}
          />
        )}

        {/* ══════════════════════════════════════════════
            BENEFICIARIES DIRECTORY VIEW
            ══════════════════════════════════════════════ */}
        {activeView === "beneficiaries" && (
          <section className="ppr-section">
            <div className="ppr-w">
              <div className="ppr-eyebrow">Families</div>
              <div className="ppr-head">
                <h1 className="ppr-display">Beneficiaries</h1>
                <p className="text-sm text-[#556172] tabular-nums">
                  {filteredBeneficiaries.length} families shown
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 mb-6">
                <input
                  type="search"
                  value={benSearch}
                  onChange={(e) => setBenSearch(e.target.value)}
                  placeholder="Search by name, village or cooperative…"
                  className="flex-1 min-w-[220px] rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm text-[#101827] outline-none focus:border-[#F68211]"
                />
                <select
                  value={benCoopFilter}
                  onChange={(e) => setBenCoopFilter(e.target.value)}
                  aria-label="Filter by cooperative"
                  className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm text-[#101827] outline-none focus:border-[#F68211]"
                >
                  <option value="">All cooperatives</option>
                  {cooperatives.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {filteredBeneficiaries.length === 0 ? (
                <p className="text-sm text-[#556172]">No beneficiaries match.</p>
              ) : (
                <div className="ppr-grid">
                  {filteredBeneficiaries.map((ben) => {
                    const loc = joinLocationParts(ben.village, ben.district);
                    return (
                      <button
                        key={ben.id}
                        type="button"
                        onClick={() => navigateToHash(`ben-${ben.id}`)}
                        className="ppr-card ppr-card-click flex flex-col justify-between"
                      >
                        <div>
                          <div className="ppr-ph !h-[130px] !p-0 overflow-hidden !bg-[#F2F4F7]">
                            <ImageUnavailableCard
                              className="h-full w-full border-0 rounded-none"
                              label={ben.fullName}
                            />
                          </div>
                          <div className="ppr-b">
                            <h3 className="ppr-display">{ben.fullName}</h3>
                            <p className="ppr-card-sub">
                              {loc || "Location recorded"}
                              {ben.cooperativeName ? (
                                <>
                                  <br />
                                  {ben.cooperativeName}
                                  {ben.executiveRole ? ` · ${ben.executiveRole}` : ""}
                                </>
                              ) : null}
                            </p>
                            <div className="ppr-row tabular-nums">
                              <span>
                                <b>{ben.receivedCount}</b>
                                Received
                              </span>
                              <span>
                                <b>{ben.returnedCount}</b>
                                Returned
                              </span>
                              <span className="self-center rounded-full bg-[#FFF4E6] px-2.5 py-0.5 text-xs font-semibold text-[#B85600]">
                                {ben.statusLabel}
                              </span>
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════════
            BENEFICIARY PROFILE VIEW (Privacy-Safe)
            ══════════════════════════════════════════════ */}
        {activeView === "ben" && selectedBeneficiary && (
          <section className="ppr-section">
            <div className="ppr-w">
              <button
                type="button"
                onClick={() => navigateToHash("beneficiaries")}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B85600] hover:text-[#101827] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>All beneficiaries</span>
              </button>

              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <ImageUnavailableCard
                  variant="dark"
                  className="h-[300px] rounded-2xl"
                  label={selectedBeneficiary.fullName}
                />

                <div>
                  {joinLocationParts(
                    selectedBeneficiary.village,
                    selectedBeneficiary.sector,
                    selectedBeneficiary.district
                  ) && (
                    <div className="ppr-eyebrow">
                      {joinLocationParts(
                        selectedBeneficiary.village,
                        selectedBeneficiary.sector,
                        selectedBeneficiary.district
                      )}
                    </div>
                  )}
                  <h2 className="ppr-display text-3xl sm:text-[40px] text-[#101827]">
                    {selectedBeneficiary.fullName}
                  </h2>
                  {(selectedBeneficiary.cooperativeName || selectedBeneficiary.executiveRole || selectedBeneficiary.iherenaCode || selectedBeneficiary.gender) && (
                    <p className="mt-2 text-sm sm:text-base text-[#556172]">
                      {selectedBeneficiary.cooperativeName && (
                        <>
                          Member of{" "}
                          {selectedBeneficiary.cooperativeId ? (
                            <button
                              type="button"
                              onClick={() =>
                                navigateToHash(`coop-${selectedBeneficiary.cooperativeId}`)
                              }
                              className="font-semibold text-[#B85600] hover:underline cursor-pointer"
                            >
                              {selectedBeneficiary.cooperativeName}
                            </button>
                          ) : (
                            <span className="font-semibold text-[#101827]">
                              {selectedBeneficiary.cooperativeName}
                            </span>
                          )}
                        </>
                      )}
                      {selectedBeneficiary.executiveRole
                        ? ` · ${selectedBeneficiary.executiveRole}`
                        : ""}
                      {selectedBeneficiary.iherenaCode
                        ? ` · IHERENA ${selectedBeneficiary.iherenaCode}`
                        : ""}
                      {selectedBeneficiary.gender
                        ? ` · ${selectedBeneficiary.gender}`
                        : ""}
                    </p>
                  )}

                  <div className="mt-5 grid grid-cols-3 gap-4">
                    <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                      <b className="ppr-display block text-[26px] text-[#101827] tabular-nums">
                        {selectedBeneficiary.receivedCount}
                      </b>
                      <span className="text-[13px] text-[#556172]">Received</span>
                    </div>
                    <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                      <b className="ppr-display block text-[26px] text-[#101827] tabular-nums">
                        {selectedBeneficiary.returnedCount}
                      </b>
                      <span className="text-[13px] text-[#556172]">Returned</span>
                    </div>
                    <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                      <b className="ppr-display block text-[22px] text-[#B85600]">
                        {selectedBeneficiary.statusLabel}
                      </b>
                      <span className="text-[13px] text-[#556172]">Status</span>
                    </div>
                  </div>

                  {selectedBeneficiary.testimony && (
                    <blockquote className="mt-5 rounded-xl border border-[#E2E8F0] bg-white p-4 text-sm italic text-[#101827]">
                      &ldquo;{selectedBeneficiary.testimony}&rdquo;
                    </blockquote>
                  )}

                  <p className="mt-4 flex items-center gap-2 text-[13px] text-[#556172]">
                    <ShieldCheck className="h-4 w-4 text-[#F68211] shrink-0" />
                    <span>
                      Only publicly authorised information is shown. Contact details stay
                      private.
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════════
            IMPACT EXPLORER VIEW (Map, Distribution, Returns)
            ══════════════════════════════════════════════ */}
        {activeView === "impact" && (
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
        )}

        {/* ══════════════════════════════════════════════
            DONATE & PARTNER WITH US VIEW
            ══════════════════════════════════════════════ */}
        {activeView === "support" && (
          <SupportSectionView
            paymentInfo={paymentInfo}
            onNavigateView={(hash) => navigateToHash(hash)}
          />
        )}
      </main>

      {/* ══════════════════════════════════════════════
          PRE-FOOTER BAND (Exact Preview .band + .big)
          ══════════════════════════════════════════════ */}
      <div className="ppr-band">
        <div className="ppr-w">
          <h3 className="ppr-display text-[26px] text-[#101827] mb-1.5">
            Help the cycle continue
          </h3>
          <p className="text-[#556172] mb-5">
            One pig returned as two. Every gift reaches new families.
          </p>
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={() => navigateToHash("donate")}
              className="ppr-big"
            >
              Donate &hearts;
            </button>
            <button
              type="button"
              onClick={() => navigateToHash("partner")}
              className="ppr-btn ppr-btn-outline"
            >
              Partner With Us
            </button>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════
          QUIET FOOTER (Exact Preview Style + Existing Links)
          ══════════════════════════════════════════════ */}
      <footer className="ppr-footer">
        <div className="ppr-w flex flex-wrap items-center justify-between gap-4">
          <span>
            &copy; {new Date().getFullYear()} Pig Project Rwanda &middot; Staff sign-in is a
            separate admin dashboard.
          </span>
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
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
    </div>
  );
}

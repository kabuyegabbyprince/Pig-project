"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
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
  paymentInfo: PublicPaymentInfo;
  projectAreaSummaries?: PublicProjectAreaSummary[];
}

type MarqueeFrame = {
  id: string;
  label: string;
  imageUrl: string;
};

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
  const mqRef = useRef<HTMLDivElement | null>(null);
  const mqTrackRef = useRef<HTMLDivElement | null>(null);
  const mqPosRef = useRef(0);
  const mqHoverRef = useRef(false);
  const mqTouchRef = useRef(false);
  const mqWheelPausedRef = useRef(false);
  const mqResumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  const realHeroPhotos = useMemo<MarqueeFrame[]>(() => {
    const frames: MarqueeFrame[] = [];
    const seen = new Set<string>();

    if (heroData.imageUrl?.trim()) {
      const url = heroData.imageUrl.trim();
      seen.add(url);
      frames.push({
        id: "hero-primary",
        label: heroData.imageAlt || "Pig Project Rwanda",
        imageUrl: url,
      });
    }

    for (const item of galleryItems) {
      const url = item.imageUrl?.trim();
      if (url && !seen.has(url)) {
        seen.add(url);
        frames.push({
          id: item.id,
          label: item.title || item.location || "Field activity",
          imageUrl: url,
        });
      }
      if (frames.length >= 6) break;
    }

    for (const story of stories) {
      const url = story.imageUrl?.trim();
      if (url && !seen.has(url)) {
        seen.add(url);
        frames.push({
          id: `story-${story.id}`,
          label: story.title || story.location || "Community story",
          imageUrl: url,
        });
      }
      if (frames.length >= 6) break;
    }

    return frames;
  }, [galleryItems, heroData.imageAlt, heroData.imageUrl, stories]);

  const marqueeLoopFrames = useMemo<MarqueeFrame[]>(() => {
    if (realHeroPhotos.length === 0) return [];
    const expanded: MarqueeFrame[] = [];
    while (expanded.length < 4) {
      for (const frame of realHeroPhotos) {
        expanded.push(frame);
        if (expanded.length >= 6) break;
      }
    }
    if (expanded.length % 2 === 1) {
      expanded.push(realHeroPhotos[0]);
    }
    return expanded;
  }, [realHeroPhotos]);

  useEffect(() => {
    if (activeView !== "home" || marqueeLoopFrames.length === 0) return;

    mqHoverRef.current = false;
    mqTouchRef.current = false;
    mqWheelPausedRef.current = false;
    mqPosRef.current = mqRef.current?.scrollTop ?? 0;

    let rafId = 0;
    let lastTs = performance.now();

    const step = (now: number) => {
      const dt = Math.min(64, Math.max(0, now - lastTs));
      lastTs = now;

      const el = mqRef.current;
      if (el) {
        const halfHeight = (mqTrackRef.current?.offsetHeight ?? el.scrollHeight) / 2;
        if (
          halfHeight > 0 &&
          !mqHoverRef.current &&
          !mqTouchRef.current &&
          !mqWheelPausedRef.current
        ) {
          mqPosRef.current += (dt / 1000) * 46;
          if (mqPosRef.current >= halfHeight) {
            mqPosRef.current -= halfHeight;
          }
          el.scrollTop = mqPosRef.current;
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (mqResumeTimerRef.current) {
        clearTimeout(mqResumeTimerRef.current);
      }
    };
  }, [activeView, marqueeLoopFrames.length]);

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
    if (stories.length > 0) return stories.slice(0, 4);
    return galleryItems.slice(0, 4);
  }, [stories, galleryItems]);

  const partnerMarqueeHalf = useMemo(() => {
    if (teamMembers.length === 0) return [];
    const repeatCount = Math.max(1, Math.ceil(6 / teamMembers.length));
    const list: { key: string; partner: PublicTeamMemberCard }[] = [];
    for (let copy = 0; copy < repeatCount; copy++) {
      for (const partner of teamMembers) {
        list.push({ key: `copy-${copy}-${partner.id}`, partner });
      }
    }
    return list;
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
          <div className="ppr-ph relative overflow-hidden p-0">
            {coop.photoUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={coop.photoUrl}
                alt={coop.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-end p-3 text-xs font-medium text-[#FE940D]">
                {loc || coop.cell || coop.code || coop.name}
              </div>
            )}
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

          <nav className="hidden md:flex items-center gap-6" aria-label="Main navigation">
            {navItems.map((item) => {
              const isActive =
                activeView === item.view ||
                (item.view === "cooperatives" && activeView === "coop") ||
                (item.view === "beneficiaries" && activeView === "ben");
              return (
                <button
                  key={item.hash}
                  type="button"
                  onClick={() => navigateToHash(item.hash)}
                  className={`text-[15px] whitespace-nowrap cursor-pointer transition-colors ${
                    isActive
                      ? "font-semibold text-[#101827] border-b-2 border-[#F68211] py-1"
                      : "text-[#556172] hover:text-[#101827] py-1 border-b-2 border-transparent"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <Link
              href="/gallery"
              prefetch={false}
              className="text-[15px] text-[#556172] hover:text-[#101827] whitespace-nowrap"
            >
              Gallery
            </Link>
            <Link
              href="/team"
              prefetch={false}
              className="text-[15px] text-[#556172] hover:text-[#101827] whitespace-nowrap"
            >
              Partners
            </Link>
            <Link
              href="/login"
              prefetch={false}
              className="text-[14px] text-[#556172] hover:text-[#101827] whitespace-nowrap"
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
          <div>
            {/* Hero */}
            <div className="ppr-hero">
              <div className="ppr-w ppr-hg">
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

                {/* Right Tilted Auto-Moving & Scrollable Real Photography Marquee */}
                {marqueeLoopFrames.length > 0 && (
                  <div
                    ref={mqRef}
                    className="ppr-mq"
                    onMouseEnter={() => {
                      mqHoverRef.current = true;
                    }}
                    onMouseLeave={() => {
                      mqHoverRef.current = false;
                    }}
                    onTouchStart={() => {
                      const el = mqRef.current;
                      if (el) {
                        const half =
                          (mqTrackRef.current?.offsetHeight ?? el.scrollHeight) / 2;
                        if (half > 0 && el.scrollTop <= 2) {
                          el.scrollTop += half;
                          mqPosRef.current = el.scrollTop;
                        }
                      }
                      mqTouchRef.current = true;
                      if (mqResumeTimerRef.current) {
                        clearTimeout(mqResumeTimerRef.current);
                      }
                    }}
                    onTouchEnd={() => {
                      if (mqResumeTimerRef.current) {
                        clearTimeout(mqResumeTimerRef.current);
                      }
                      mqResumeTimerRef.current = setTimeout(() => {
                        mqTouchRef.current = false;
                      }, 900);
                    }}
                    onTouchCancel={() => {
                      mqTouchRef.current = false;
                    }}
                    onWheel={(e) => {
                      const el = mqRef.current;
                      if (el) {
                        const half =
                          (mqTrackRef.current?.offsetHeight ?? el.scrollHeight) / 2;
                        if (half > 0 && e.deltaY < 0 && el.scrollTop <= 2) {
                          el.scrollTop += half;
                          mqPosRef.current = el.scrollTop;
                        }
                      }
                      mqWheelPausedRef.current = true;
                      if (mqResumeTimerRef.current) {
                        clearTimeout(mqResumeTimerRef.current);
                      }
                      mqResumeTimerRef.current = setTimeout(() => {
                        mqWheelPausedRef.current = false;
                      }, 900);
                    }}
                    onScroll={() => {
                      const el = mqRef.current;
                      if (!el) return;
                      if (
                        mqHoverRef.current ||
                        mqTouchRef.current ||
                        mqWheelPausedRef.current
                      ) {
                        const half =
                          (mqTrackRef.current?.offsetHeight ?? el.scrollHeight) / 2;
                        if (half > 0 && el.scrollTop >= half) {
                          el.scrollTop -= half;
                        }
                        mqPosRef.current = el.scrollTop;
                      }
                    }}
                  >
                    <div ref={mqTrackRef} className="ppr-mq-track">
                      {[0, 1].map((dupIdx) =>
                        marqueeLoopFrames.map((frame, idx) => (
                          <div
                            key={`${dupIdx}-${frame.id}-${idx}`}
                            aria-hidden={dupIdx === 1 ? true : undefined}
                            className={`ppr-pf ${idx % 2 === 0 ? "ppr-pf-1" : "ppr-pf-2"}`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={frame.imageUrl}
                              alt={frame.label}
                              referrerPolicy="no-referrer"
                              className="absolute inset-0 h-full w-full object-cover"
                            />
                            <span className="ppr-pf-cap">{frame.label}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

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
                    Our stories are being updated. Please check back soon.
                  </div>
                ) : (
                  <div className="ppr-story">
                    {displayedStories.map((story) => (
                      <div key={story.id} className="ppr-card">
                        <div className="ppr-ph relative overflow-hidden p-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={story.imageUrl}
                            alt={story.title}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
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
                <h2 className="ppr-display">Help the cycle continue</h2>
                <p className="mx-auto my-3 max-w-[480px] text-slate-200">
                  Partner with us to place more pigs with more families.
                </p>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => navigateToHash("partner")}
                    className="ppr-btn ppr-btn-gd"
                  >
                    Partner With Us
                  </button>
                </div>
              </div>
            </section>

            {/* Partners Behind the Project (Existing DB TeamMember rows) */}
            {teamMembers.length > 0 && (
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

                  <div className="partners-marquee-viewport">
                    <div className="partners-marquee-track">
                      {[0, 1].map((loopIndex) =>
                        partnerMarqueeHalf.map(({ key, partner }) => (
                          <Link
                            key={`loop-${loopIndex}-${key}`}
                            href={`/team/${partner.id}`}
                            prefetch={false}
                            aria-hidden={loopIndex === 1 ? true : undefined}
                            tabIndex={loopIndex === 1 ? -1 : undefined}
                            className="ppr-card w-[220px] sm:w-[245px] shrink-0 p-3.5 hover:border-[#F68211]/60"
                          >
                            <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[#F2F4F7]">
                              {partner.photoUrl ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={partner.photoUrl}
                                  alt={partner.fullName}
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center bg-[#101827] text-lg font-bold text-[#FE940D]">
                                  {partner.fullName.slice(0, 2).toUpperCase()}
                                </div>
                              )}
                            </div>
                            <h3 className="mt-3 truncate text-sm font-bold text-[#101827]">
                              {partner.fullName}
                            </h3>
                            <p className="truncate text-xs text-[#556172]">{partner.role}</p>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>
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
                          <div className="ppr-ph !h-[130px] flex items-center justify-between">
                            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#F68211] text-sm font-bold text-[#0B1320]">
                              {ben.fullName.slice(0, 2).toUpperCase()}
                            </span>
                            {ben.district && (
                              <span className="text-xs font-medium text-[#FE940D]">
                                {ben.district}
                              </span>
                            )}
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
                <div className="h-[300px] rounded-2xl bg-gradient-to-br from-[#0B1320] to-[#172338] p-7 flex flex-col justify-between text-white">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F68211] text-lg font-bold text-[#0B1320]">
                    {selectedBeneficiary.fullName.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#FE940D]">
                      Registered Revolving Fund Household
                    </p>
                    <p className="ppr-display text-2xl mt-1">
                      {selectedBeneficiary.fullName}
                    </p>
                  </div>
                </div>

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

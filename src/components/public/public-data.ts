import { prisma } from "@/lib/prisma";
import {
  getPublishedGalleryItems,
  getPublishedGroundStories,
  getStorageFieldPhotos,
} from "@/lib/gallery";

export type PublicHeroData = {
  title: string;
  description: string;
  primaryButtonText: string;
  primaryButtonLink: string;
  secondaryButtonText: string;
  secondaryButtonLink: string;
  imageUrl: string;
  imageAlt: string;
};

export type PublicGalleryPhoto = {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string;
  category: string | null;
  location: string | null;
  photoDate: string | null;
  photographer: string | null;
};

export type PublicStoryItem = {
  id: string;
  title: string;
  excerpt: string;
  body: string;
  imageUrl: string;
  location: string | null;
  photoDate: string | null;
  author: string | null;
};

export type PublicTeamMember = {
  id: string;
  fullName: string;
  role: string;
  specialization: string | null;
  bio: string | null;
  responsibilities: string | null;
  photoUrl: string | null;
  isFeatured: boolean;
};

export type PublicImpactStats = {
  totalFamilies: number;
  activeBeneficiariesCount: number;
  totalPigsDistributed: number;
  totalPigsReturned: number;
  totalCooperatives: number;
  districtsReached: number;
  sectorsReached: number;
  cellsReached: number;
  villagesReached: number;
  pigletsBorn: number;
  vetActivitiesCount: number;
  fieldVisitsCount: number;
  completedCyclesCount: number;
  totalActiveHerd: number;
};

export type PublicLocationVillage = {
  id: string;
  name: string;
};

export type PublicLocationCell = {
  id: string;
  name: string;
  villages: PublicLocationVillage[];
};

export type PublicLocationSector = {
  id: string;
  name: string;
  cells: PublicLocationCell[];
};

export type PublicLocationDistrict = {
  id: string;
  slug: string;
  name: string;
  sectors: PublicLocationSector[];
  sectorCount: number;
  cellCount: number;
  villageCount: number;
  beneficiariesCount: number;
  cooperativesCount: number;
  distributionsCount: number;
  returnsCount: number;
  photos: PublicGalleryPhoto[];
};

export type PublicCooperativeSummary = {
  id: string;
  name: string;
  code: string | null;
  cellName: string;
  sectorName: string | null;
  districtName: string | null;
  districtSlug: string | null;
  villageNames: string[];
  leaderName: string | null;
  joinedDate: string;
  maxMembers: number;
  memberCount: number;
  familiesCount: number;
  distributionsCount: number;
  returnsCount: number;
  currentPigsCount: number;
  pigletsBornCount: number;
  photoUrl: string | null;
  description: string;
  mainActivities: string[];
};

export type PublicFamilySummary = {
  id: string;
  referenceCode: string;
  fullName: string;
  status: string;
  statusLabel: string;
  joinedDate: string;
  districtName: string | null;
  districtSlug: string | null;
  sectorName: string | null;
  cellName: string | null;
  villageName: string | null;
  locationLabel: string;
  cooperativeName: string | null;
  cooperativeId: string | null;
  storyExcerpt: string;
  hasTestimony: boolean;
  distributionsCount: number;
  returnsCount: number;
  pigletsBornCount: number;
  photoUrl: string | null;
};

export type PublicActivityItem = {
  slug: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  highlights: string[];
  metricLabel: string;
  metricValue: number;
  photoUrl: string | null;
  galleryPhotos: PublicGalleryPhoto[];
};

export type PublicHomepagePayload = {
  heroData: PublicHeroData;
  heroSlides: Array<{ imageUrl: string; title: string; location: string | null }>;
  stats: PublicImpactStats;
  locations: PublicLocationDistrict[];
  cooperatives: PublicCooperativeSummary[];
  families: PublicFamilySummary[];
  activities: PublicActivityItem[];
  galleryPhotos: PublicGalleryPhoto[];
  stories: PublicStoryItem[];
  teamMembers: PublicTeamMember[];
  totalTeamCount: number;
};

export function slugifyLocation(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatBeneficiaryStatusLabel(status: string): string {
  const map: Record<string, string> = {
    ACTIVE: "Active Participant",
    COMPLETED: "Cycle Completed",
    AWAITING_PIGLET: "Awaiting First Pig",
    PIGLET_RECEIVED: "Pig Received",
    GROWING: "Raising Livestock",
    PREGNANT: "Expecting Litter",
    LITTER_BORN: "Litter Recorded",
    PIGLETS_GROWING: "Raising Offspring",
    REPAYMENT_DUE: "Preparing Returns",
    PARTIALLY_REPAID: "1st Return Logged",
    REPAID_3_PIGLETS: "Revolving Goal Met",
    INACTIVE: "Inactive",
    SUSPENDED: "Suspended",
    WITHDRAWN: "Withdrawn",
  };
  return map[status] || status.replace(/_/g, " ");
}

function normalizePhotoUrl(url: string): string {
  return url.trim().split("?")[0].toLowerCase();
}

function pickDistinctPhoto(
  photos: PublicGalleryPhoto[],
  keywords: string[],
  usedUrls: Set<string>
): string | null {
  const lowered = keywords
    .map((k) => k.trim().toLowerCase())
    .filter((k) => k.length > 1);
  if (lowered.length === 0) return null;

  const matched = photos.find((p) => {
    const norm = normalizePhotoUrl(p.imageUrl);
    if (usedUrls.has(norm)) return false;
    const haystack = `${p.title} ${p.description || ""} ${p.category || ""} ${p.location || ""}`.toLowerCase();
    return lowered.some((kw) => haystack.includes(kw));
  });

  if (!matched) return null;
  usedUrls.add(normalizePhotoUrl(matched.imageUrl));
  return matched.imageUrl;
}

function normalizeLocationName(name: string | null | undefined): string {
  return (name || "").trim().toLowerCase();
}

function resolveWorkbookCoopName(
  notes: string | null | undefined,
  cell: string | null | undefined
): string | null {
  if (notes) {
    const srcMatch = notes.match(/\bSrcCoop:\s*([^|\n]+)/i);
    if (srcMatch?.[1]) return srcMatch[1].trim();
    const rowMatch = notes.match(/All Beneficiaries!R(\d+)/i);
    if (rowMatch?.[1]) {
      const r = parseInt(rowMatch[1], 10);
      if (r === 80 || (r >= 3 && r <= 16) || (r >= 29 && r <= 31)) return "ABADAHIRWA";
      if (r === 2 || (r >= 17 && r <= 28) || (r >= 32 && r <= 35)) return "ICYEREKEZO";
      if ((r >= 50 && r <= 60) || (r >= 74 && r <= 76) || r === 78) return "INDASHIKIRWA";
      if ((r >= 61 && r <= 73) || r === 77 || r === 79) return "ABUNZUBUMWE";
    }
  }
  const c = (cell || "").trim().toLowerCase();
  if (c === "gasagara") return "ABAHUJE IMBARAGA";
  if (c === "bisenga") return "UBUMWE";
  if (c === "kinyana") return "UMUCYO";
  return null;
}

export async function getPublicWebsiteData(): Promise<PublicHomepagePayload> {
  const [
    heroContent,
    rawGallery,
    rawStories,
    storagePhotos,
    rawTeam,
    rawBeneficiaries,
    rawPigs,
    rawDistributions,
    littersAgg,
    pigReturnsAgg,
    returnedPigletsCount,
    rawCooperatives,
    coopMembers,
    rawDistricts,
    vetExamsCount,
    vetRecordsCount,
    vaccinationsCount,
    fieldVisitsCount,
    completedCyclesCount,
    littersWithPig,
    coopProfileSettings,
  ] = await Promise.all([
    prisma.websiteContent.findFirst({ where: { page: "home", section: "hero" } }).catch(() => null),
    getPublishedGalleryItems().catch(() => []),
    getPublishedGroundStories().catch(() => []),
    getStorageFieldPhotos(120).catch(() => []),
    prisma.teamMember
      .findMany({
        where: { isPublished: true },
        orderBy: [{ isFeatured: "desc" }, { displayOrder: "asc" }, { createdAt: "asc" }],
      })
      .catch(() => []),
    prisma.beneficiary
      .findMany({
        where: { deletedAt: null },
        orderBy: { registrationDate: "desc" },
        select: {
          id: true,
          beneficiaryNumber: true,
          fullName: true,
          status: true,
          registrationDate: true,
          districtId: true,
          sectorId: true,
          cellId: true,
          villageId: true,
          districtStr: true,
          sectorStr: true,
          cellStr: true,
          villageStr: true,
          savingsGroup: true,
          notes: true,
          testimony: true,
          district: { select: { id: true, name: true } },
          sector: { select: { id: true, name: true } },
          cell: { select: { id: true, name: true } },
          village: { select: { id: true, name: true } },
          distributions: { select: { id: true } },
          returns: { select: { quantity: true } },
          _count: { select: { legacyReturns: true } },
        },
      })
      .catch(() => []),
    prisma.pig
      .findMany({
        where: { deletedAt: null },
        select: {
          id: true,
          status: true,
          currentBeneficiaryId: true,
          cooperativeId: true,
          ownerMemberId: true,
        },
      })
      .catch(() => []),
    prisma.pigDistribution
      .findMany({
        select: {
          id: true,
          pigId: true,
          beneficiaryId: true,
          districtId: true,
        },
      })
      .catch(() => []),
    prisma.litter.aggregate({ _sum: { numberBorn: true } }).catch(() => ({ _sum: { numberBorn: 0 } })),
    prisma.pigReturn.aggregate({ _sum: { quantity: true } }).catch(() => ({ _sum: { quantity: 0 } })),
    prisma.piglet
      .count({
        where: {
          status: { in: ["RETURNED", "AVAILABLE_FOR_REDISTRIBUTION", "REDISTRIBUTED"] },
        },
      })
      .catch(() => 0),
    prisma.cooperative
      .findMany({
        where: { isActive: true },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          name: true,
          code: true,
          cellName: true,
          leaderName: true,
          maxMembers: true,
          createdAt: true,
        },
      })
      .catch(() => []),
    prisma.user
      .findMany({
        where: {
          deletedAt: null,
          isActive: true,
          cooperativeId: { not: null },
        },
        select: {
          id: true,
          cooperativeId: true,
          districtName: true,
          sectorName: true,
          cellName: true,
        },
      })
      .catch(() => []),
    prisma.district
      .findMany({
        orderBy: { name: "asc" },
        include: {
          sectors: {
            orderBy: { name: "asc" },
            include: {
              cells: {
                orderBy: { name: "asc" },
                include: {
                  villages: {
                    orderBy: { name: "asc" },
                    select: { id: true, name: true },
                  },
                },
              },
            },
          },
        },
      })
      .catch(() => []),
    prisma.veterinaryExamination.count().catch(() => 0),
    prisma.veterinaryRecord.count().catch(() => 0),
    prisma.vaccination.count().catch(() => 0),
    prisma.fieldVisit.count().catch(() => 0),
    prisma.revolvingCycle.count({ where: { status: "COMPLETED" } }).catch(() => 0),
    prisma.litter
      .findMany({
        select: {
          numberBorn: true,
          motherPig: { select: { currentBeneficiaryId: true } },
        },
      })
      .catch(() => []),
    prisma.systemSetting
      .findMany({
        where: { key: { startsWith: "coop_profile:" } },
        select: { key: true, value: true },
      })
      .catch(() => []),
  ]);

  const coopProfileCapById = new Map<string, number>();
  for (const s of coopProfileSettings) {
    if (!s.key.startsWith("coop_profile:")) continue;
    try {
      const parsed = JSON.parse(s.value) as { cachedMemberCount?: number };
      if (typeof parsed.cachedMemberCount === "number" && parsed.cachedMemberCount > 0) {
        coopProfileCapById.set(s.key.slice("coop_profile:".length), parsed.cachedMemberCount);
      }
    } catch {
      // ignore malformed JSON
    }
  }

  const galleryPhotos: PublicGalleryPhoto[] = rawGallery.map((g) => ({
    id: g.id,
    title: g.title,
    description: g.description,
    imageUrl: g.imageUrl,
    category: g.category,
    location: g.location,
    photoDate: g.photoDate ? g.photoDate.toISOString() : null,
    photographer: g.photographer,
  }));

  const stories: PublicStoryItem[] = rawStories.map((s) => ({
    id: s.id,
    title: s.title,
    excerpt:
      s.description && s.description.trim() !== "it works"
        ? s.description.trim()
        : `Community progress recorded${s.location ? ` in ${s.location}` : ""}.`,
    body:
      s.description && s.description.trim() !== "it works"
        ? s.description.trim()
        : `Field update documented from ${s.location || "our partner community in Rwanda"} showcasing livestock growth and household resilience.`,
    imageUrl: s.imageUrl,
    location: s.location,
    photoDate: s.photoDate ? s.photoDate.toISOString() : null,
    author: s.photographer,
  }));

  const seenAllPhotoUrls = new Set<string>();
  const allPhotos: PublicGalleryPhoto[] = [];
  for (const p of [
    ...galleryPhotos,
    ...stories.map((st) => ({
      id: st.id,
      title: st.title,
      description: st.body,
      imageUrl: st.imageUrl,
      category: "Field Story",
      location: st.location,
      photoDate: st.photoDate,
      photographer: st.author,
    })),
    ...storagePhotos.map((sp) => ({
      id: sp.id,
      title: sp.title,
      description: sp.description,
      imageUrl: sp.imageUrl,
      category: sp.category,
      location: sp.location,
      photoDate: null,
      photographer: null,
    })),
  ]) {
    const norm = normalizePhotoUrl(p.imageUrl);
    if (seenAllPhotoUrls.has(norm)) continue;
    seenAllPhotoUrls.add(norm);
    allPhotos.push(p);
  }

  // Build hero slides strictly from unique existing project/storage photographs (no duplicates)
  const heroSlides: Array<{ imageUrl: string; title: string; location: string | null }> = [];
  const seenSlideUrls = new Set<string>();
  if (heroContent?.imageUrl) {
    const norm = normalizePhotoUrl(heroContent.imageUrl);
    seenSlideUrls.add(norm);
    heroSlides.push({
      imageUrl: heroContent.imageUrl,
      title: heroContent.imageAlt || "Pig Project Rwanda field operations",
      location: "Rwanda",
    });
  }
  for (const sp of storagePhotos) {
    const norm = normalizePhotoUrl(sp.imageUrl);
    if (seenSlideUrls.has(norm)) continue;
    seenSlideUrls.add(norm);
    heroSlides.push({
      imageUrl: sp.imageUrl,
      title: sp.title,
      location: sp.location,
    });
  }
  for (const p of allPhotos) {
    const norm = normalizePhotoUrl(p.imageUrl);
    if (seenSlideUrls.has(norm)) continue;
    seenSlideUrls.add(norm);
    heroSlides.push({
      imageUrl: p.imageUrl,
      title: p.title,
      location: p.location,
    });
  }
  const heroPrimaryUrl = heroSlides[0]?.imageUrl || "";

  // Deduplicated pig distribution count (matching /app/page.tsx logic)
  const activePigIds = new Set(rawPigs.map((p) => p.id));
  const assignedPigIds = new Set<string>();
  for (const p of rawPigs) {
    if (
      p.currentBeneficiaryId !== null ||
      p.ownerMemberId !== null ||
      p.status === "DISTRIBUTED" ||
      p.status === "REDISTRIBUTED"
    ) {
      assignedPigIds.add(p.id);
    }
  }
  for (const d of rawDistributions) {
    if (d.pigId && activePigIds.has(d.pigId)) {
      assignedPigIds.add(d.pigId);
    }
  }
  const totalPigsDistributed = assignedPigIds.size;
  const returnBatchQty = pigReturnsAgg._sum.quantity ?? 0;
  const totalPigsReturned = returnBatchQty > 0 ? returnBatchQty : returnedPigletsCount;

  // Map piglets born per beneficiary
  const pigletsByBeneficiary = new Map<string, number>();
  for (const lit of littersWithPig) {
    const bId = lit.motherPig?.currentBeneficiaryId;
    if (bId) {
      pigletsByBeneficiary.set(bId, (pigletsByBeneficiary.get(bId) ?? 0) + (lit.numberBorn || 0));
    }
  }

  // Cooperative lookup maps
  const membersCountByCoop = new Map<string, number>();
  const coopIdByMemberId = new Map<string, string>();
  const locationByCoop = new Map<string, { district: string | null; sector: string | null }>();
  for (const m of coopMembers) {
    if (!m.cooperativeId) continue;
    membersCountByCoop.set(m.cooperativeId, (membersCountByCoop.get(m.cooperativeId) ?? 0) + 1);
    coopIdByMemberId.set(m.id, m.cooperativeId);
    if (!locationByCoop.has(m.cooperativeId) && (m.districtName || m.sectorName)) {
      locationByCoop.set(m.cooperativeId, {
        district: m.districtName,
        sector: m.sectorName,
      });
    }
  }

  const coopByName = new Map(
    rawCooperatives.map((c) => [c.name.trim().toLowerCase(), c])
  );

  // Build district location lookup from cells
  const districtByCellName = new Map<string, { districtName: string; sectorName: string }>();
  for (const d of rawDistricts) {
    for (const s of d.sectors) {
      for (const c of s.cells) {
        districtByCellName.set(normalizeLocationName(c.name), {
          districtName: d.name,
          sectorName: s.name,
        });
      }
    }
  }

  // Build families list (privacy-safe: NO nationalId, phone, GPS, or internal admin notes)
  const coopById = new Map(rawCooperatives.map((c) => [c.id, c]));
  const beneficiaryFullNamesLower = new Set(
    rawBeneficiaries
      .map((b) => b.fullName?.trim().toLowerCase())
      .filter((n): n is string => Boolean(n))
  );
  const usedFamilyPhotoUrls = new Set<string>();
  const families: PublicFamilySummary[] = rawBeneficiaries.map((b) => {
    const districtName = b.district?.name || b.districtStr || null;
    const sectorName = b.sector?.name || b.sectorStr || null;
    const cellName = b.cell?.name || b.cellStr || null;
    const villageName = b.village?.name || b.villageStr || null;

    let matchedCoopId: string | null = null;
    let cooperativeName: string | null = b.savingsGroup?.trim() || null;

    if (b.beneficiaryNumber.startsWith("COOP-")) {
      const uid = b.beneficiaryNumber.replace(/^COOP-/, "");
      const cid = coopIdByMemberId.get(uid);
      if (cid) {
        matchedCoopId = cid;
        cooperativeName = coopById.get(cid)?.name || cooperativeName;
      }
    }
    if (!matchedCoopId && cooperativeName) {
      const lowerCoop = cooperativeName.toLowerCase();
      const byName =
        coopByName.get(lowerCoop) ??
        (lowerCoop === "abunzebumwe" ? coopByName.get("abunzubumwe") : undefined);
      if (byName) matchedCoopId = byName.id;
    }
    if (!matchedCoopId) {
      const wbCoopName = resolveWorkbookCoopName(b.notes, cellName);
      if (wbCoopName) {
        const byName = coopByName.get(wbCoopName.toLowerCase());
        if (byName) {
          matchedCoopId = byName.id;
          cooperativeName = cooperativeName || byName.name;
        }
      }
    }

    const locationParts = [villageName, cellName, sectorName, districtName].filter(Boolean);
    const returnsCount =
      b.returns.reduce((sum, r) => sum + (r.quantity ?? 1), 0) + (b._count?.legacyReturns ?? 0);
    const distributionsCount = b.distributions.length;
    const pigletsBornCount = pigletsByBeneficiary.get(b.id) ?? 0;

    const cleanTestimony = b.testimony?.trim() || "";
    const storyExcerpt = cleanTestimony
      ? cleanTestimony
      : `Participating in the revolving livestock program${districtName ? ` in ${districtName} District` : ""}${
          distributionsCount > 0 ? ` with ${distributionsCount} pig allocation${distributionsCount > 1 ? "s" : ""}` : ""
        }${returnsCount > 0 ? ` and ${returnsCount} returned piglet${returnsCount > 1 ? "s" : ""}` : ""}.`;

    const locKeywords = [
      districtName || "",
      sectorName || "",
      cellName || "",
      cooperativeName || "",
    ].filter(Boolean);

    return {
      id: b.id,
      referenceCode: b.beneficiaryNumber,
      fullName: "Cooperative Member",
      status: b.status,
      statusLabel: formatBeneficiaryStatusLabel(b.status),
      joinedDate: b.registrationDate.toISOString(),
      districtName,
      districtSlug: districtName ? slugifyLocation(districtName) : null,
      sectorName,
      cellName,
      villageName,
      locationLabel: locationParts.join(", ") || "Rwanda Program Area",
      cooperativeName,
      cooperativeId: matchedCoopId,
      storyExcerpt,
      hasTestimony: Boolean(cleanTestimony),
      distributionsCount,
      returnsCount,
      pigletsBornCount,
      photoUrl: allPhotos.length > 0 ? pickDistinctPhoto(allPhotos, locKeywords, usedFamilyPhotoUrls) : null,
    };
  });

  // Aggregate family stats by cooperative
  const activePigsForCounts = rawPigs.filter(
    (p) => p.status !== "DECEASED" && p.status !== "SOLD" && p.status !== "INACTIVE"
  );

  const usedCoopPhotoUrls = new Set<string>();
  const activeRawCooperatives = rawCooperatives.filter((coop) => {
    const rawMemberCount = membersCountByCoop.get(coop.id) ?? 0;
    const cachedCount = coopProfileCapById.get(coop.id) ?? 0;
    const hasLinkedFamilies = families.some(
      (f) =>
        f.cooperativeId === coop.id ||
        (f.cooperativeName && f.cooperativeName.toLowerCase() === coop.name.trim().toLowerCase())
    );
    const hasPigs = activePigsForCounts.some((p) => p.cooperativeId === coop.id);
    if (
      !coop.code &&
      cachedCount === 0 &&
      rawMemberCount === 0 &&
      !hasLinkedFamilies &&
      !hasPigs &&
      beneficiaryFullNamesLower.has(coop.name.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const cooperatives: PublicCooperativeSummary[] = activeRawCooperatives.map((coop, idx) => {
    const linkedFamilies = families.filter(
      (f) =>
        f.cooperativeId === coop.id ||
        (f.cooperativeName && f.cooperativeName.toLowerCase() === coop.name.trim().toLowerCase())
    );
    const linkedFamilyIds = new Set(linkedFamilies.map((f) => f.id));
    const cellGeo = districtByCellName.get(normalizeLocationName(coop.cellName));
    const userLoc = locationByCoop.get(coop.id);
    const districtName =
      linkedFamilies.find((f) => f.districtName)?.districtName ||
      cellGeo?.districtName ||
      userLoc?.district ||
      null;
    const sectorName =
      linkedFamilies.find((f) => f.sectorName)?.sectorName ||
      cellGeo?.sectorName ||
      userLoc?.sector ||
      null;
    const villageNames = Array.from(
      new Set(
        linkedFamilies
          .map((f) => f.villageName?.trim())
          .filter((v): v is string => Boolean(v))
      )
    );

    const cachedCount = coopProfileCapById.get(coop.id) ?? 0;
    const memberCount = Math.max(
      membersCountByCoop.get(coop.id) ?? 0,
      linkedFamilies.length,
      cachedCount
    );
    const distributionsCount = linkedFamilies.reduce((s, f) => s + f.distributionsCount, 0);
    const returnsCount = linkedFamilies.reduce((s, f) => s + f.returnsCount, 0);
    const pigletsBornCount = linkedFamilies.reduce((s, f) => s + f.pigletsBornCount, 0);
    const currentPigsCount = activePigsForCounts.filter(
      (p) =>
        p.cooperativeId === coop.id ||
        (p.currentBeneficiaryId !== null && linkedFamilyIds.has(p.currentBeneficiaryId)) ||
        (p.ownerMemberId !== null && coopIdByMemberId.get(p.ownerMemberId) === coop.id)
    ).length;

    const keywords = [coop.name, coop.cellName, districtName || ""].filter(Boolean);
    let assignedPhotoUrl = pickDistinctPhoto(allPhotos, keywords, usedCoopPhotoUrls);
    if (!assignedPhotoUrl && allPhotos.length > 0) {
      const nextUnused =
        allPhotos.find((p) => !usedCoopPhotoUrls.has(normalizePhotoUrl(p.imageUrl))) ??
        allPhotos[idx % allPhotos.length];
      usedCoopPhotoUrls.add(normalizePhotoUrl(nextUnused.imageUrl));
      assignedPhotoUrl = nextUnused.imageUrl;
    }

    return {
      id: coop.id,
      name: coop.name,
      code: coop.code,
      cellName: coop.cellName,
      sectorName,
      districtName,
      districtSlug: districtName ? slugifyLocation(districtName) : null,
      villageNames,
      leaderName: coop.leaderName,
      joinedDate: coop.createdAt.toISOString(),
      maxMembers: Math.max(coop.maxMembers, cachedCount),
      memberCount,
      familiesCount: Math.max(linkedFamilies.length, memberCount),
      distributionsCount,
      returnsCount,
      currentPigsCount,
      pigletsBornCount,
      photoUrl: assignedPhotoUrl,
      description: `Community pig farming cooperative operating in ${coop.cellName} Cell${
        districtName ? `, ${districtName} District` : ""
      }, uniting local households in livestock care, mutual accountability, and revolving piglet solidarity.`,
      mainActivities: [
        "Collective Pig Husbandry & Housing",
        "2-Piglet Revolving Fund Accountability",
        "Routine Veterinary & Biosecurity Checks",
        "Member Livestock Record Keeping",
      ],
    };
  });

  // Aggregate locations hierarchy (Districts -> Sectors -> Cells -> Villages)
  const districtStatsMap = new Map<
    string,
    {
      beneficiariesCount: number;
      cooperativesCount: number;
      distributionsCount: number;
      returnsCount: number;
    }
  >();

  for (const f of families) {
    if (!f.districtName) continue;
    const key = normalizeLocationName(f.districtName);
    const current = districtStatsMap.get(key) || {
      beneficiariesCount: 0,
      cooperativesCount: 0,
      distributionsCount: 0,
      returnsCount: 0,
    };
    current.beneficiariesCount += 1;
    current.distributionsCount += f.distributionsCount;
    current.returnsCount += f.returnsCount;
    districtStatsMap.set(key, current);
  }

  for (const c of cooperatives) {
    if (!c.districtName) continue;
    const key = normalizeLocationName(c.districtName);
    const current = districtStatsMap.get(key) || {
      beneficiariesCount: 0,
      cooperativesCount: 0,
      distributionsCount: 0,
      returnsCount: 0,
    };
    current.cooperativesCount += 1;
    districtStatsMap.set(key, current);
  }

  const locations: PublicLocationDistrict[] = rawDistricts.map((d) => {
    const key = normalizeLocationName(d.name);
    const agg = districtStatsMap.get(key) || {
      beneficiariesCount: 0,
      cooperativesCount: 0,
      distributionsCount: 0,
      returnsCount: 0,
    };
    const cellCount = d.sectors.reduce((sum, s) => sum + s.cells.length, 0);
    const villageCount = d.sectors.reduce(
      (sum, s) => sum + s.cells.reduce((cSum, c) => cSum + c.villages.length, 0),
      0
    );
    const locPhotos = allPhotos.filter((p) => {
      const text = `${p.location || ""} ${p.title} ${p.description || ""}`.toLowerCase();
      return (
        text.includes(key) ||
        d.sectors.some((s) => text.includes(s.name.toLowerCase()))
      );
    });

    return {
      id: d.id,
      slug: slugifyLocation(d.name),
      name: d.name,
      sectors: d.sectors.map((s) => ({
        id: s.id,
        name: s.name,
        cells: s.cells.map((c) => ({
          id: c.id,
          name: c.name,
          villages: c.villages.map((v) => ({ id: v.id, name: v.name })),
        })),
      })),
      sectorCount: d.sectors.length,
      cellCount,
      villageCount,
      beneficiariesCount: agg.beneficiariesCount,
      cooperativesCount: agg.cooperativesCount,
      distributionsCount: agg.distributionsCount,
      returnsCount: agg.returnsCount,
      photos: locPhotos,
    };
  });

  // Also ensure any district referenced on beneficiaries but not yet in District table appears gracefully
  const knownDistrictKeys = new Set(locations.map((l) => normalizeLocationName(l.name)));
  for (const f of families) {
    if (!f.districtName) continue;
    const key = normalizeLocationName(f.districtName);
    if (knownDistrictKeys.has(key)) continue;
    knownDistrictKeys.add(key);
    const agg = districtStatsMap.get(key) || {
      beneficiariesCount: 0,
      cooperativesCount: 0,
      distributionsCount: 0,
      returnsCount: 0,
    };
    locations.push({
      id: `ext-${slugifyLocation(f.districtName)}`,
      slug: slugifyLocation(f.districtName),
      name: f.districtName,
      sectors: [],
      sectorCount: 0,
      cellCount: 0,
      villageCount: 0,
      beneficiariesCount: agg.beneficiariesCount,
      cooperativesCount: agg.cooperativesCount,
      distributionsCount: agg.distributionsCount,
      returnsCount: agg.returnsCount,
      photos: allPhotos.filter((p) =>
        `${p.location || ""} ${p.title}`.toLowerCase().includes(key)
      ),
    });
  }

  // Prioritize active districts with operations first, then alphabetical
  locations.sort((a, b) => {
    const scoreA = a.beneficiariesCount + a.cooperativesCount * 5 + a.sectorCount;
    const scoreB = b.beneficiariesCount + b.cooperativesCount * 5 + b.sectorCount;
    if (scoreA !== scoreB) return scoreB - scoreA;
    return a.name.localeCompare(b.name);
  });

  const totalSectors = locations.reduce((sum, l) => sum + l.sectorCount, 0);
  const totalCells = locations.reduce((sum, l) => sum + l.cellCount, 0);
  const totalVillages = locations.reduce((sum, l) => sum + l.villageCount, 0);

  const vetActivitiesCount = vetExamsCount + vetRecordsCount + vaccinationsCount;

  const activeBeneficiariesCount = rawBeneficiaries.filter(
    (b) => !["INACTIVE", "SUSPENDED", "WITHDRAWN"].includes(b.status)
  ).length;

  const stats: PublicImpactStats = {
    totalFamilies: rawBeneficiaries.length,
    activeBeneficiariesCount,
    totalPigsDistributed,
    totalPigsReturned,
    totalCooperatives: cooperatives.length,
    districtsReached: locations.length,
    sectorsReached: totalSectors,
    cellsReached: totalCells,
    villagesReached: totalVillages,
    pigletsBorn: littersAgg._sum.numberBorn ?? 0,
    vetActivitiesCount,
    fieldVisitsCount,
    completedCyclesCount,
    totalActiveHerd: rawPigs.filter((p) => p.status !== "DECEASED" && p.status !== "INACTIVE").length,
  };

  // Build 8 core activities grounded in real metrics and matched project photographs
  const activityTemplates: Array<{
    slug: string;
    title: string;
    shortDescription: string;
    fullDescription: string;
    highlights: string[];
    metricLabel: string;
    metricValue: number;
    keywords: string[];
  }> = [
    {
      slug: "pig-distribution",
      title: "Pig Distribution",
      shortDescription:
        "Providing healthy, vet-cleared starter pigs directly to selected rural households and cooperative members.",
      fullDescription:
        "Every distribution starts with careful community identification led by Cell Managers and cooperative leaders. Each selected household receives a vaccinated, ear-tagged pig ready for productive rearing and long-term income stability.",
      highlights: [
        "Pre-handover veterinary screening and ear tagging",
        "Household readiness and shelter verification before allocation",
        "Signed revolving fund agreement documented for community transparency",
      ],
      metricLabel: "Pigs Distributed",
      metricValue: totalPigsDistributed,
      keywords: ["distribution", "handover", "allocate", "piglet"],
    },
    {
      slug: "family-empowerment",
      title: "Family Empowerment",
      shortDescription:
        "Equipping vulnerable families with productive livestock assets, training, and household resilience.",
      fullDescription:
        "Pig Project Rwanda treats each pig as productive rural capital. Families receive hands-on guidance in nutrition, housing hygiene, and financial planning so livestock income strengthens education, nutrition, and farm livelihoods.",
      highlights: [
        "Household-focused asset ownership and practical animal care training",
        "Follow-up field visits by Cell Managers and project officers",
        "Direct connection to cooperative peer support networks",
      ],
      metricLabel: "Families Supported",
      metricValue: rawBeneficiaries.length,
      keywords: ["family", "beneficiary", "community", "household"],
    },
    {
      slug: "cooperative-development",
      title: "Cooperative Development",
      shortDescription:
        "Strengthening cell-level cooperatives where members share knowledge, accountability, and market access.",
      fullDescription:
        "Local cooperatives unite up to 15 member households under elected cooperative leaders and Cell Managers. Group structure ensures collective problem-solving, coordinated veterinary scheduling, and stronger market bargaining power.",
      highlights: [
        "Peer accountability across local cells (Akagari)",
        "Coordinated livestock readiness reports and group mentorship",
        "Transparent tracking of member progress and mutual aid",
      ],
      metricLabel: "Active Cooperatives",
      metricValue: rawCooperatives.length,
      keywords: ["cooperative", "group", "ubumwe", "meeting"],
    },
    {
      slug: "pig-breeding",
      title: "Pig Breeding",
      shortDescription:
        "Recording healthy litters and supporting responsible breeding cycles that multiply community herds.",
      fullDescription:
        "Structured breeding tracking monitors gestation milestones, litter survival rates, and piglet growth. Healthy litters enable families both to fulfill their revolving return obligation and to retain surplus pigs for household prosperity.",
      highlights: [
        "Monitored litters with survival and growth tracking",
        "Improved genetic stock selection and breeding scheduling",
        "Piglet identification from birth through weaning",
      ],
      metricLabel: "Piglets Born",
      metricValue: littersAgg._sum.numberBorn ?? 0,
      keywords: ["breeding", "litter", "piglet", "birth"],
    },
    {
      slug: "pig-return-program",
      title: "Pig Return Program",
      shortDescription:
        "Passing the gift forward as families return two weaned pigs to launch new households in the fund.",
      fullDescription:
        "Our revolving model turns one initial pig into an expanding community endowment. When a family's sow produces healthy offspring, two weaned piglets are returned, inspected by a veterinarian, and allocated to awaiting families.",
      highlights: [
        "Two-piglet revolving commitment per distributed animal",
        "Veterinary health verification prior to every pass-on transfer",
        "Continuous zero-interest expansion across neighboring villages",
      ],
      metricLabel: "Pigs Returned",
      metricValue: totalPigsReturned,
      keywords: ["return", "revolving", "pass", "transfer"],
    },
    {
      slug: "veterinary-support",
      title: "Veterinary Support",
      shortDescription:
        "Delivering continuous clinical exams, vaccinations, treatments, and biosecurity supervision.",
      fullDescription:
        "Dedicated veterinarians inspect animals regularly in the field, record clinical examinations, administer preventive vaccines, and treat illnesses early—safeguarding both family assets and public marketplace quality.",
      highlights: [
        "Routine on-farm health checks and weight monitoring",
        "Preventive vaccination and rapid treatment protocols",
        "Veterinary clearance required prior to redistribution or sale",
      ],
      metricLabel: "Clinical Interventions",
      metricValue: vetActivitiesCount,
      keywords: ["vet", "veterinary", "health", "vaccine", "clinic"],
    },
    {
      slug: "community-engagement",
      title: "Community Engagement",
      shortDescription:
        "Conducting field visits, village trainings, and transparent community planning sessions.",
      fullDescription:
        "Cell Managers and project leaders stay present on the ground through regular household visits, cell accountability meetings, and practical demonstrations that keep communities aligned and informed.",
      highlights: [
        "Scheduled field visits across districts, sectors, and cells",
        "Transparent selection and community reporting sessions",
        "Direct feedback channels from members to leadership",
      ],
      metricLabel: "Field Visits Logged",
      metricValue: fieldVisitsCount,
      keywords: ["visit", "community", "meeting", "training"],
    },
    {
      slug: "agricultural-livestock",
      title: "Agricultural & Livestock Activities",
      shortDescription:
        "Integrating pig manure composting, feed supply chains, and sustainable mixed farming.",
      fullDescription:
        "Beyond livestock multiplication, pig farming supplies nutrient-rich organic manure for household crops while connecting farmers to balanced animal feed supplies and verified local market outlets.",
      highlights: [
        "Organic fertilizer production boosting household crop yields",
        "Reliable access to cooperative animal food and supplements",
        "Verified market pathways connecting farmers to buyers",
      ],
      metricLabel: "Active Tracked Herd",
      metricValue: stats.totalActiveHerd,
      keywords: ["farm", "feed", "agriculture", "livestock", "manure"],
    },
  ];

  const usedActivityPhotoUrls = new Set<string>();
  const activities: PublicActivityItem[] = activityTemplates.map((tpl) => {
    const matched = allPhotos.filter((p) => {
      const text = `${p.title} ${p.description || ""} ${p.category || ""}`.toLowerCase();
      return tpl.keywords.some((kw) => text.includes(kw));
    });
    const photoUrl = pickDistinctPhoto(allPhotos, tpl.keywords, usedActivityPhotoUrls);
    return {
      slug: tpl.slug,
      title: tpl.title,
      shortDescription: tpl.shortDescription,
      fullDescription: tpl.fullDescription,
      highlights: tpl.highlights,
      metricLabel: tpl.metricLabel,
      metricValue: tpl.metricValue,
      photoUrl,
      galleryPhotos: matched,
    };
  });

  const teamMembers: PublicTeamMember[] = rawTeam.map((m) => ({
    id: m.id,
    fullName: m.fullName,
    role: m.role,
    specialization: m.specialization,
    bio: m.bio,
    responsibilities: m.responsibilities,
    photoUrl: m.photoUrl,
    isFeatured: m.isFeatured,
  }));

  const heroData: PublicHeroData = {
    title: heroContent?.title || "Empowering Families. Feeding Communities.",
    description:
      heroContent?.description ||
      "Building sustainable livelihoods through livestock distribution, community cooperatives, and agricultural development across Rwanda.",
    primaryButtonText: heroContent?.primaryButtonText || "Explore Our Impact",
    primaryButtonLink: heroContent?.primaryButtonLink || "/#our-impact",
    secondaryButtonText: heroContent?.secondaryButtonText || "Support Our Mission",
    secondaryButtonLink: heroContent?.secondaryButtonLink || "/donate",
    imageUrl: heroPrimaryUrl,
    imageAlt: heroContent?.imageAlt || "Pig Project Rwanda farmers and livestock empowerment",
  };

  return {
    heroData,
    heroSlides,
    stats,
    locations,
    cooperatives,
    families,
    activities,
    galleryPhotos,
    stories,
    teamMembers,
    totalTeamCount: teamMembers.length,
  };
}

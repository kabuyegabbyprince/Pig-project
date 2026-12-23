import { prisma } from "@/lib/prisma";
import {
  getPublishedGalleryItems,
  getPublishedGroundStories,
  getStorageFieldPhotos,
} from "@/lib/gallery";
import {
  ECOMMERCE_PAYMENT_CODE_KEY,
  ECOMMERCE_PAYMENT_LABEL_KEY,
} from "@/lib/constants/ecommerce";
import type {
  PublicActivityRecord,
  PublicBeneficiarySummary,
  PublicCooperativeSummary,
  PublicDistributionRecord,
  PublicExecutiveMember,
  PublicGalleryCard,
  PublicHeroData,
  PublicMeetingSchedule,
  PublicPaymentInfo,
  PublicProjectAreaSummary,
  PublicReturnRecord,
  PublicTeamMemberCard,
} from "@/lib/public-portal-types";

export interface PublicPortalPayload {
  heroData: PublicHeroData;
  totalBeneficiaries: number;
  totalPigsDistributed: number;
  litterbornCount: number;
  returnedPiglets: number;
  cooperatives: PublicCooperativeSummary[];
  beneficiaries: PublicBeneficiarySummary[];
  teamMembers: PublicTeamMemberCard[];
  galleryItems: PublicGalleryCard[];
  stories: PublicGalleryCard[];
  storagePhotos: PublicGalleryCard[];
  paymentInfo: PublicPaymentInfo;
  projectAreaSummaries: PublicProjectAreaSummary[];
}

type StoredAddressFields = {
  districtName?: string;
  sectorName?: string;
  cellName?: string;
  villageName?: string;
};

type StoredCoopProfile = {
  projectArea?: string;
  district?: string;
  sector?: string;
  cell?: string;
  meeting1?: string;
  meeting2?: string;
  cachedMemberCount?: number;
  executiveCommittee?: Array<{
    position?: string;
    fullName?: string;
    remark?: string | null;
  }>;
};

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

function parseBeneficiaryNotes(notes: string | null | undefined): {
  sn: number | null;
  iherenaCode: string | null;
  executiveRole: string | null;
} {
  if (!notes) {
    return { sn: null, iherenaCode: null, executiveRole: null };
  }
  const snMatch = notes.match(/\bS\/N\s+(\d+)\b/i);
  const iherenaMatch = notes.match(/\bIHERENA:\s*([^|]+)/i);
  const execMatch = notes.match(/\bExecutive:\s*([^|]+)/i);
  const parsedSn = snMatch ? parseInt(snMatch[1], 10) : NaN;
  return {
    sn: Number.isFinite(parsedSn) ? parsedSn : null,
    iherenaCode: iherenaMatch ? iherenaMatch[1].trim() || null : null,
    executiveRole: execMatch ? execMatch[1].trim() || null : null,
  };
}

function toIsoDate(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string" || typeof value === "number") {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }
  return new Date().toISOString();
}

function firstNonEmpty(...values: Array<string | null | undefined>): string {
  for (const v of values) {
    const trimmed = typeof v === "string" ? v.trim() : "";
    if (trimmed) return trimmed;
  }
  return "";
}

function deriveBeneficiaryStatus(
  rawStatus: string | null | undefined,
  received: number,
  returned: number,
  expectedReturn: number
): PublicBeneficiarySummary["statusLabel"] {
  const upper = String(rawStatus ?? "").toUpperCase();
  if (
    upper === "COMPLETED" ||
    upper === "REPAID_3_PIGLETS" ||
    (expectedReturn > 0 && returned >= expectedReturn) ||
    (received > 0 && returned >= 2)
  ) {
    return "Completed";
  }
  if (
    returned > 0 ||
    upper === "PARTIALLY_REPAID" ||
    upper === "REPAYMENT_DUE" ||
    upper === "LITTER_BORN" ||
    upper === "PIGLETS_GROWING" ||
    upper === "PREGNANT"
  ) {
    return "In Progress";
  }
  if (received > 0 || upper === "PIGLET_RECEIVED" || upper === "GROWING") {
    return "Raising";
  }
  return "Registered";
}

export async function getPublicPortalData(): Promise<PublicPortalPayload> {
  const [
    beneficiariesRaw,
    cooperativesRaw,
    usersRaw,
    userAddressSettingsRaw,
    pigsRaw,
    distributionsRaw,
    returnsRaw,
    revolvingCyclesRaw,
    returnedPigletsRaw,
    littersAgg,
    memberReportsRaw,
    vetExamsRaw,
    districtsRaw,
    sectorsRaw,
    cellsRaw,
    villagesRaw,
    fetchedTeamMembers,
    fetchedGalleryItems,
    fetchedStories,
    fetchedStoragePhotos,
    fetchedHeroContent,
    paymentSettingsRaw,
    coopProfileSettingsRaw,
    projectAreaSummarySetting,
  ] = await Promise.all([
    prisma.beneficiary
      .findMany({
        where: { deletedAt: null },
        select: {
          id: true,
          beneficiaryNumber: true,
          fullName: true,
          gender: true,
          notes: true,
          districtStr: true,
          sectorStr: true,
          cellStr: true,
          villageStr: true,
          districtId: true,
          sectorId: true,
          cellId: true,
          villageId: true,
          status: true,
          registrationDate: true,
          savingsGroup: true,
          testimony: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      })
      .catch(() => []),
    prisma.cooperative
      .findMany({
        where: { isActive: true },
        orderBy: { createdAt: "desc" },
      })
      .catch(() => []),
    prisma.user
      .findMany({
        where: { deletedAt: null },
        select: {
          id: true,
          name: true,
          role: true,
          cooperativeId: true,
          districtName: true,
          sectorName: true,
          cellName: true,
          villageName: true,
          isActive: true,
        },
      })
      .catch(() => []),
    prisma.systemSetting
      .findMany({
        where: { key: { startsWith: "user_address:" } },
        select: { key: true, value: true },
      })
      .catch(() => []),
    prisma.pig
      .findMany({
        where: { deletedAt: null },
        select: {
          id: true,
          tagNumber: true,
          breed: true,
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
          distributionDate: true,
          initialCondition: true,
          districtId: true,
          sectorId: true,
          cellId: true,
          villageId: true,
        },
        orderBy: { distributionDate: "desc" },
      })
      .catch(() => []),
    prisma.pigReturn
      .findMany({
        select: {
          id: true,
          pigId: true,
          beneficiaryId: true,
          returnDate: true,
          quantity: true,
          condition: true,
          veterinaryVerified: true,
          districtId: true,
          sectorId: true,
          cellId: true,
          villageId: true,
        },
        orderBy: { returnDate: "desc" },
      })
      .catch(() => []),
    prisma.revolvingCycle
      .findMany({
        where: { status: { not: "CANCELLED" } },
        select: {
          beneficiaryId: true,
          expectedReturn: true,
          status: true,
        },
      })
      .catch(() => []),
    prisma.piglet
      .findMany({
        where: {
          OR: [
            { status: { in: ["RETURNED", "AVAILABLE_FOR_REDISTRIBUTION", "REDISTRIBUTED"] } },
            { returnedFromId: { not: null } },
          ],
        },
        select: {
          id: true,
          status: true,
          returnedFromId: true,
        },
      })
      .catch(() => []),
    prisma.litter
      .aggregate({ _sum: { numberBorn: true } })
      .catch(() => ({ _sum: { numberBorn: 0 } })),
    prisma.cooperativeMemberReport
      .findMany({
        select: {
          id: true,
          cooperativeId: true,
          cooperativeName: true,
          reportType: true,
          summary: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
        take: 100,
      })
      .catch(() => []),
    prisma.veterinaryExamination
      .findMany({
        select: {
          id: true,
          pigId: true,
          beneficiaryId: true,
          examinationDate: true,
          verificationStatus: true,
          healthStatus: true,
        },
        orderBy: { examinationDate: "desc" },
        take: 100,
      })
      .catch(() => []),
    prisma.district.findMany({ select: { id: true, name: true } }).catch(() => []),
    prisma.sector.findMany({ select: { id: true, name: true } }).catch(() => []),
    prisma.cell.findMany({ select: { id: true, name: true } }).catch(() => []),
    prisma.village.findMany({ select: { id: true, name: true } }).catch(() => []),
    prisma.teamMember
      .findMany({
        where: { isPublished: true },
        orderBy: [{ isFeatured: "desc" }, { displayOrder: "asc" }, { createdAt: "asc" }],
        take: 24,
      })
      .catch(() => []),
    getPublishedGalleryItems(120).catch(() => []),
    getPublishedGroundStories(12).catch(() => []),
    getStorageFieldPhotos(120).catch(() => []),
    prisma.websiteContent
      .findFirst({ where: { page: "home", section: "hero" } })
      .catch(() => null),
    prisma.systemSetting
      .findMany({
        where: {
          key: { in: [ECOMMERCE_PAYMENT_CODE_KEY, ECOMMERCE_PAYMENT_LABEL_KEY] },
        },
        select: { key: true, value: true },
      })
      .catch(() => []),
    prisma.systemSetting
      .findMany({
        where: { key: { startsWith: "coop_profile:" } },
        select: { key: true, value: true },
      })
      .catch(() => []),
    prisma.systemSetting
      .findUnique({
        where: { key: "project_area_summary" },
        select: { value: true },
      })
      .catch(() => null),
  ]);

  const coopProfileById = new Map<string, StoredCoopProfile>();
  for (const s of coopProfileSettingsRaw) {
    if (!s.key.startsWith("coop_profile:")) continue;
    const cid = s.key.slice("coop_profile:".length);
    try {
      const parsed = JSON.parse(s.value) as StoredCoopProfile;
      coopProfileById.set(cid, parsed);
    } catch {
      // ignore malformed JSON
    }
  }

  let projectAreaSummaries: PublicProjectAreaSummary[] = [];
  if (projectAreaSummarySetting?.value) {
    try {
      const parsed = JSON.parse(projectAreaSummarySetting.value) as Array<Record<string, unknown>>;
      if (Array.isArray(parsed)) {
        projectAreaSummaries = parsed
          .filter((item) => item && typeof item.projectArea === "string")
          .map((item) => ({
            projectArea: String(item.projectArea),
            totalBeneficiaries: Number(item.totalBeneficiaries ?? 0),
            male: Number(item.male ?? 0),
            female: Number(item.female ?? 0),
            genderNotStated: Number(item.genderNotStated ?? 0),
            validNationalIds: Number(item.validNationalIds ?? 0),
            missingOrInvalidIds: Number(item.missingOrInvalidIds ?? 0),
          }));
      }
    } catch {
      projectAreaSummaries = [];
    }
  }

  const districtNameById = new Map(districtsRaw.map((d) => [d.id, d.name]));
  const sectorNameById = new Map(sectorsRaw.map((s) => [s.id, s.name]));
  const cellNameById = new Map(cellsRaw.map((c) => [c.id, c.name]));
  const villageNameById = new Map(villagesRaw.map((v) => [v.id, v.name]));

  // Parse user_address:<userId> settings stored by user-profile-address.ts
  const addressByUserId = new Map<string, StoredAddressFields>();
  for (const s of userAddressSettingsRaw) {
    if (!s.key.startsWith("user_address:")) continue;
    const uid = s.key.slice("user_address:".length);
    try {
      const parsed = JSON.parse(s.value) as StoredAddressFields;
      addressByUserId.set(uid, parsed);
    } catch {
      // ignore malformed JSON
    }
  }

  const userById = new Map(usersRaw.map((u) => [String(u.id), u]));

  const resolveUserAddress = (userId: string | null | undefined) => {
    if (!userId) return { district: "", sector: "", cell: "", village: "" };
    const u = userById.get(String(userId));
    const stored = addressByUserId.get(String(userId));
    return {
      district: firstNonEmpty(u?.districtName, stored?.districtName),
      sector: firstNonEmpty(u?.sectorName, stored?.sectorName),
      cell: firstNonEmpty(u?.cellName, stored?.cellName),
      village: firstNonEmpty(u?.villageName, stored?.villageName),
    };
  };

  const pigById = new Map(pigsRaw.map((p) => [p.id, p]));
  const activePigIds = new Set(pigsRaw.map((p) => p.id));

  // Total pigs distributed across whole program (matches page.tsx / revolving logic)
  const assignedPigIds = new Set<string>();
  for (const p of pigsRaw) {
    if (
      p.currentBeneficiaryId !== null ||
      p.ownerMemberId !== null ||
      p.status === "DISTRIBUTED" ||
      p.status === "REDISTRIBUTED"
    ) {
      assignedPigIds.add(p.id);
    }
  }
  for (const d of distributionsRaw) {
    if (d.pigId && activePigIds.has(d.pigId)) {
      assignedPigIds.add(d.pigId);
    }
  }
  const totalPigsDistributed = assignedPigIds.size;

  // Total returns across whole program (matches page.tsx exactly)
  const totalReturnQty = returnsRaw.reduce((acc, r) => acc + (r.quantity || 0), 0);
  const returnedPigletsStatusCount = returnedPigletsRaw.filter((pl) =>
    ["RETURNED", "AVAILABLE_FOR_REDISTRIBUTION", "REDISTRIBUTED"].includes(String(pl.status))
  ).length;
  const returnedPiglets =
    totalReturnQty > 0 ? totalReturnQty : returnedPigletsStatusCount;

  // Legacy returns count per beneficiary (matches /api/beneficiaries/route.ts)
  const legacyReturnsByBenId = new Map<string, number>();
  for (const pl of returnedPigletsRaw) {
    if (pl.returnedFromId) {
      legacyReturnsByBenId.set(
        pl.returnedFromId,
        (legacyReturnsByBenId.get(pl.returnedFromId) ?? 0) + 1
      );
    }
  }

  // Expected return per beneficiary from active RevolvingCycles
  const expectedReturnByBenId = new Map<string, number>();
  for (const rc of revolvingCyclesRaw) {
    expectedReturnByBenId.set(
      rc.beneficiaryId,
      (expectedReturnByBenId.get(rc.beneficiaryId) ?? 0) + (rc.expectedReturn || 0)
    );
  }

  // Lookup helpers to map beneficiaries <-> cooperatives
  const coopById = new Map(cooperativesRaw.map((c) => [c.id, c]));
  const coopByNameLower = new Map(
    cooperativesRaw.map((c) => [c.name.trim().toLowerCase(), c])
  );
  const userCoopIdByUserId = new Map<string, string>();
  for (const u of usersRaw) {
    if (u.cooperativeId) {
      userCoopIdByUserId.set(String(u.id), u.cooperativeId);
    }
  }

  // Distributions & Returns indexed by beneficiaryId
  const distsByBenId = new Map<string, typeof distributionsRaw>();
  for (const d of distributionsRaw) {
    const list = distsByBenId.get(d.beneficiaryId) ?? [];
    list.push(d);
    distsByBenId.set(d.beneficiaryId, list);
  }

  const activePigsCountByBenId = new Map<string, number>();
  for (const p of pigsRaw) {
    if (p.currentBeneficiaryId) {
      activePigsCountByBenId.set(
        p.currentBeneficiaryId,
        (activePigsCountByBenId.get(p.currentBeneficiaryId) ?? 0) + 1
      );
    }
  }

  const returnsByBenId = new Map<string, typeof returnsRaw>();
  for (const r of returnsRaw) {
    const list = returnsByBenId.get(r.beneficiaryId) ?? [];
    list.push(r);
    returnsByBenId.set(r.beneficiaryId, list);
  }

  // Build public-safe beneficiaries list
  const beneficiaryNameById = new Map<string, string>();
  const benToCoopId = new Map<string, string>();
  const beneficiaryFullNamesLower = new Set(
    beneficiariesRaw
      .map((b) => b.fullName?.trim().toLowerCase())
      .filter((n): n is string => Boolean(n))
  );

  const beneficiaries: PublicBeneficiarySummary[] = beneficiariesRaw.map((b) => {
    beneficiaryNameById.set(b.id, "Cooperative Member");

    let matchedCoopId: string | null = null;
    let linkedUserId: string | null = null;
    if (b.beneficiaryNumber.startsWith("COOP-")) {
      linkedUserId = b.beneficiaryNumber.slice(5);
      matchedCoopId = userCoopIdByUserId.get(linkedUserId) ?? null;
    }
    if (!matchedCoopId && b.savingsGroup) {
      const lowerGroup = b.savingsGroup.trim().toLowerCase();
      const coopMatch =
        coopByNameLower.get(lowerGroup) ??
        (lowerGroup === "abunzebumwe" ? coopByNameLower.get("abunzubumwe") : undefined);
      if (coopMatch) matchedCoopId = coopMatch.id;
    }
    if (!matchedCoopId) {
      const wbCoopName = resolveWorkbookCoopName(
        (b as { notes?: string | null }).notes,
        b.cellStr || (b.cellId ? cellNameById.get(b.cellId) : null)
      );
      if (wbCoopName) {
        const coopMatch = coopByNameLower.get(wbCoopName.toLowerCase());
        if (coopMatch) matchedCoopId = coopMatch.id;
      }
    }
    if (matchedCoopId) {
      benToCoopId.set(b.id, matchedCoopId);
    }

    const matchedCoop = matchedCoopId ? coopById.get(matchedCoopId) : undefined;
    const memberAddr = resolveUserAddress(linkedUserId);
    const managerAddr = resolveUserAddress(matchedCoop?.createdById);

    const benDists = distsByBenId.get(b.id) ?? [];
    const benReturns = returnsByBenId.get(b.id) ?? [];

    const receivedCount = Math.max(
      benDists.length,
      activePigsCountByBenId.get(b.id) ?? 0
    );
    const batchReturnSum = benReturns.reduce((s, r) => s + (r.quantity || 0), 0);
    const returnedCount =
      batchReturnSum + (legacyReturnsByBenId.get(b.id) ?? 0);
    const expectedReturn = expectedReturnByBenId.get(b.id) ?? 0;

    const district = firstNonEmpty(
      b.districtStr,
      b.districtId ? districtNameById.get(b.districtId) : null,
      memberAddr.district,
      managerAddr.district
    );
    const sector = firstNonEmpty(
      b.sectorStr,
      b.sectorId ? sectorNameById.get(b.sectorId) : null,
      memberAddr.sector,
      managerAddr.sector
    );
    const cell = firstNonEmpty(
      b.cellStr,
      b.cellId ? cellNameById.get(b.cellId) : null,
      memberAddr.cell,
      matchedCoop?.cellName,
      managerAddr.cell
    );
    const village = firstNonEmpty(
      b.villageStr,
      b.villageId ? villageNameById.get(b.villageId) : null,
      memberAddr.village
    );

    const parsedNotes = parseBeneficiaryNotes(
      (b as { notes?: string | null }).notes
    );

    return {
      id: b.id,
      fullName: "Cooperative Member",
      cooperativeId: matchedCoopId,
      cooperativeName: matchedCoop?.name || firstNonEmpty(b.savingsGroup) || null,
      district,
      sector,
      cell,
      village,
      gender: (b as { gender?: string | null }).gender?.trim() || null,
      iherenaCode: parsedNotes.iherenaCode,
      executiveRole: parsedNotes.executiveRole,
      sn: parsedNotes.sn,
      receivedCount,
      returnedCount,
      statusLabel: deriveBeneficiaryStatus(
        b.status,
        receivedCount,
        returnedCount,
        expectedReturn
      ),
      joinedDate: toIsoDate(b.registrationDate || b.createdAt),
      testimony: b.testimony?.trim() || null,
    };
  });

  beneficiaries.sort((a, b) => {
    if (a.sn != null && b.sn != null) return a.sn - b.sn;
    if (a.sn != null) return 1;
    if (b.sn != null) return -1;
    return 0;
  });

  // Build Cooperatives summaries purely from DB records without duplicating unrelated photos
  const usedCoopPhotoUrls = new Set<string>();

  const activeCooperatives = cooperativesRaw.filter((coop) => {
    const coopProfile = coopProfileById.get(coop.id);
    const members = usersRaw.filter(
      (u) => u.cooperativeId === coop.id && u.isActive
    );
    const linkedBens = beneficiaries.filter((b) => b.cooperativeId === coop.id);
    const hasPigs = pigsRaw.some((p) => p.cooperativeId === coop.id);
    const hasReports = memberReportsRaw.some((rep) => rep.cooperativeId === coop.id);
    if (
      !coop.code &&
      !coopProfile &&
      members.length === 0 &&
      linkedBens.length === 0 &&
      !hasPigs &&
      !hasReports &&
      beneficiaryFullNamesLower.has(coop.name.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const cooperatives: PublicCooperativeSummary[] = activeCooperatives.map((coop) => {
    const coopProfile = coopProfileById.get(coop.id);
    const members = usersRaw.filter(
      (u) => u.cooperativeId === coop.id && u.isActive
    );
    const linkedBens = beneficiaries.filter((b) => b.cooperativeId === coop.id);

    const managerAddr = resolveUserAddress(coop.createdById);
    const leaderAddr = resolveUserAddress(coop.leaderUserId);
    const memberAddrs = members.map((m) => resolveUserAddress(m.id));

    const district = firstNonEmpty(
      leaderAddr.district,
      managerAddr.district,
      ...memberAddrs.map((a) => a.district),
      ...linkedBens.map((b) => b.district),
      coopProfile?.district
    );
    const sector = firstNonEmpty(
      leaderAddr.sector,
      managerAddr.sector,
      ...memberAddrs.map((a) => a.sector),
      ...linkedBens.map((b) => b.sector),
      coopProfile?.sector
    );
    const cell = firstNonEmpty(
      coop.cellName,
      leaderAddr.cell,
      managerAddr.cell,
      ...memberAddrs.map((a) => a.cell),
      ...linkedBens.map((b) => b.cell),
      coopProfile?.cell
    );
    const village = firstNonEmpty(
      leaderAddr.village,
      ...memberAddrs.map((a) => a.village),
      ...linkedBens.map((b) => b.village)
    );

    const linkedBenIds = new Set(linkedBens.map((b) => b.id));
    const coopMemberUserIds = new Set(members.map((m) => m.id));
    const coopPigs = pigsRaw.filter(
      (p) =>
        p.cooperativeId === coop.id ||
        (p.ownerMemberId && coopMemberUserIds.has(p.ownerMemberId)) ||
        (p.currentBeneficiaryId && linkedBenIds.has(p.currentBeneficiaryId))
    );
    const coopPigIds = new Set(coopPigs.map((p) => p.id));

    const coopDistsRaw = distributionsRaw.filter(
      (d) => linkedBenIds.has(d.beneficiaryId) || coopPigIds.has(d.pigId)
    );
    const coopReturnsRaw = returnsRaw.filter(
      (r) => linkedBenIds.has(r.beneficiaryId) || (r.pigId && coopPigIds.has(r.pigId))
    );

    const distributions: PublicDistributionRecord[] = coopDistsRaw.slice(0, 25).map((d) => {
      const pig = pigById.get(d.pigId);
      return {
        id: d.id,
        date: toIsoDate(d.distributionDate),
        beneficiaryId: d.beneficiaryId,
        beneficiaryName: beneficiaryNameById.get(d.beneficiaryId) ?? "Member",
        pigTag: pig?.tagNumber ?? "—",
        breed: pig?.breed ?? null,
        condition: d.initialCondition ?? null,
      };
    });

    const returns: PublicReturnRecord[] = coopReturnsRaw.slice(0, 25).map((r) => ({
      id: r.id,
      date: toIsoDate(r.returnDate),
      beneficiaryId: r.beneficiaryId,
      beneficiaryName: beneficiaryNameById.get(r.beneficiaryId) ?? "Member",
      quantity: r.quantity || 1,
      condition: r.condition ?? null,
      veterinaryVerified: Boolean(r.veterinaryVerified),
    }));

    const reports = memberReportsRaw.filter((rep) => rep.cooperativeId === coop.id);
    const coopVetExams = vetExamsRaw.filter(
      (v) =>
        (v.beneficiaryId && linkedBenIds.has(v.beneficiaryId)) ||
        coopPigIds.has(v.pigId)
    );

    const activities: PublicActivityRecord[] = [
      ...returns.slice(0, 6).map((r) => ({
        id: `ret-${r.id}`,
        date: r.date,
        type: "RETURN" as const,
        title: `${r.quantity} pig${r.quantity === 1 ? "" : "s"} returned`,
        detail: `${r.beneficiaryName}${r.veterinaryVerified ? " · Veterinary verified" : ""}`,
      })),
      ...distributions.slice(0, 6).map((d) => ({
        id: `dist-${d.id}`,
        date: d.date,
        type: "DISTRIBUTION" as const,
        title: d.pigTag !== "—" ? `Pig ${d.pigTag} distributed` : "Pig distributed",
        detail: d.beneficiaryName,
      })),
      ...coopVetExams.slice(0, 4).map((v) => {
        const pig = pigById.get(v.pigId);
        return {
          id: `vet-${v.id}`,
          date: toIsoDate(v.examinationDate),
          type: "VETERINARY" as const,
          title: `Veterinary check${pig?.tagNumber ? ` · ${pig.tagNumber}` : ""}`,
          detail: firstNonEmpty(v.healthStatus, v.verificationStatus.replace(/_/g, " ")),
        };
      }),
      ...reports.slice(0, 5).map((rep) => ({
        id: `rep-${rep.id}`,
        date: toIsoDate(rep.createdAt),
        type: "REPORT" as const,
        title: rep.summary,
        detail: rep.reportType.replace(/_/g, " ").toLowerCase(),
      })),
      {
        id: `init-${coop.id}`,
        date: toIsoDate(coop.createdAt),
        type: "COOPERATIVE" as const,
        title: "Cooperative registered",
        detail: cell ? `${coop.name} · ${cell}` : coop.name,
      },
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const uniqueDistPigs = new Set(coopDistsRaw.map((d) => d.pigId).filter(Boolean));
    for (const p of coopPigs) {
      if (
        p.currentBeneficiaryId !== null ||
        p.ownerMemberId !== null ||
        p.status === "DISTRIBUTED" ||
        p.status === "REDISTRIBUTED"
      ) {
        uniqueDistPigs.add(p.id);
      }
    }
    const pigsReceived = Math.max(uniqueDistPigs.size, coopDistsRaw.length);

    const coopBatchReturnQty = coopReturnsRaw.reduce(
      (sum, r) => sum + (r.quantity || 0),
      0
    );
    const coopLegacyReturnQty = linkedBens.reduce(
      (sum, b) => sum + (legacyReturnsByBenId.get(b.id) ?? 0),
      0
    );
    const pigsReturned = coopBatchReturnQty + coopLegacyReturnQty;

    const cachedCount =
      typeof coopProfile?.cachedMemberCount === "number" &&
      coopProfile.cachedMemberCount > 0
        ? coopProfile.cachedMemberCount
        : 0;
    const memberCount = Math.max(members.length, linkedBens.length, cachedCount);
    const familiesSupported = Math.max(linkedBens.length, members.length, cachedCount);

    // Assign a distinct field photo to every cooperative (keyword match first, then next unused photo)
    const allCoopPhotoPool = [...fetchedGalleryItems, ...fetchedStoragePhotos];
    const matchedPhoto =
      allCoopPhotoPool.find((g) => {
        if (usedCoopPhotoUrls.has(g.imageUrl)) return false;
        const hay = `${g.title} ${g.location ?? ""} ${g.description ?? ""}`.toLowerCase();
        return (
          hay.includes(coop.name.toLowerCase()) ||
          (cell && hay.includes(cell.toLowerCase()))
        );
      }) ??
      allCoopPhotoPool.find((g) => !usedCoopPhotoUrls.has(g.imageUrl)) ??
      allCoopPhotoPool[activeCooperatives.indexOf(coop) % Math.max(1, allCoopPhotoPool.length)];
    if (matchedPhoto) {
      usedCoopPhotoUrls.add(matchedPhoto.imageUrl);
    }

    const leaderName =
      firstNonEmpty(
        coop.leaderName,
        coop.leaderUserId ? userById.get(coop.leaderUserId)?.name : null
      ) || null;
    const coordinatorName =
      firstNonEmpty(
        coop.createdByName,
        coop.createdById ? userById.get(coop.createdById)?.name : null
      ) || null;

    const meetingSchedule: PublicMeetingSchedule | null =
      coopProfile?.meeting1 || coopProfile?.meeting2
        ? {
            meeting1: coopProfile.meeting1 ?? "",
            meeting2: coopProfile.meeting2 ?? "",
          }
        : null;

    const executiveCommittee: PublicExecutiveMember[] = Array.isArray(
      coopProfile?.executiveCommittee
    )
      ? coopProfile.executiveCommittee
          .filter((m) => m && m.fullName)
          .map((m) => ({
            position: String(m.position ?? ""),
            fullName: String(m.fullName ?? ""),
            remark: m.remark ? String(m.remark) : null,
          }))
      : [];

    return {
      id: coop.id,
      name: coop.name,
      code: coop.code ?? null,
      projectArea: coopProfile?.projectArea ?? coop.cellName ?? null,
      district,
      sector,
      cell,
      village,
      memberCount,
      familiesSupported,
      pigsReceived,
      pigsReturned,
      leaderName,
      coordinatorName,
      photoUrl: matchedPhoto?.imageUrl ?? null,
      meetingSchedule,
      executiveCommittee,
      distributions,
      returns,
      activities: activities.slice(0, 12),
    };
  });

  const paymentMap = new Map(paymentSettingsRaw.map((s) => [s.key, s.value]));
  const paymentInfo: PublicPaymentInfo = {
    paymentCode: paymentMap.get(ECOMMERCE_PAYMENT_CODE_KEY)?.trim() || "",
    paymentLabel:
      paymentMap.get(ECOMMERCE_PAYMENT_LABEL_KEY)?.trim() ||
      "Gebyian Network — Pig Project Rwanda",
  };

  // Preserve exact WebsiteContent defaults from the project's existing hero configuration
  const heroData: PublicHeroData = {
    title:
      fetchedHeroContent?.title?.trim() ||
      "One Piglet. One Family. A Fund That Keeps Moving.",
    description:
      fetchedHeroContent?.description?.trim() ||
      "Supporting vulnerable families in Rwanda through livestock empowerment, community accountability, and a sustainable revolving fund.",
    primaryButtonText:
      fetchedHeroContent?.primaryButtonText?.trim() || "Learn How It Works",
    primaryButtonLink:
      fetchedHeroContent?.primaryButtonLink?.trim() || "#how-it-works",
    secondaryButtonText:
      fetchedHeroContent?.secondaryButtonText?.trim() || "See Our Impact",
    secondaryButtonLink:
      fetchedHeroContent?.secondaryButtonLink?.trim() || "#impact",
    imageUrl: fetchedHeroContent?.imageUrl?.trim() || "/pig-hero-real.jpg",
    imageAlt:
      fetchedHeroContent?.imageAlt?.trim() ||
      "Pig production and community support in Rwanda",
  };

  return {
    heroData,
    totalBeneficiaries: beneficiariesRaw.length,
    totalPigsDistributed,
    litterbornCount: littersAgg._sum.numberBorn ?? 0,
    returnedPiglets,
    cooperatives,
    beneficiaries,
    teamMembers: fetchedTeamMembers.map((m) => ({
      id: m.id,
      fullName: m.fullName,
      role: m.role,
      specialization: m.specialization ?? null,
      bio: m.bio ?? null,
      photoUrl: m.photoUrl ?? null,
    })),
    galleryItems: fetchedGalleryItems.map((g) => ({
      id: g.id,
      title: g.title,
      description: g.description ?? null,
      imageUrl: g.imageUrl,
      category: g.category ?? null,
      location: g.location ?? null,
    })),
    stories: fetchedStories.map((s) => ({
      id: s.id,
      title: s.title,
      description: s.description ?? null,
      imageUrl: s.imageUrl,
      category: s.category ?? null,
      location: s.location ?? null,
    })),
    storagePhotos: fetchedStoragePhotos.map((p) => ({
      id: p.id,
      title: p.title,
      description: p.description ?? null,
      imageUrl: p.imageUrl,
      category: p.category ?? null,
      location: p.location ?? null,
    })),
    paymentInfo,
    projectAreaSummaries,
  };
}

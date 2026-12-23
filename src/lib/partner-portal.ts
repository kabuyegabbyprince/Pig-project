import "server-only";

import { FinanceStatus, FinanceType, PigHealthStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getPublicPortalData } from "@/lib/public-portal-data";

export type PartnerIntent = "INVEST" | "DONATE";

export type PartnerProfile = {
  participationIntent: PartnerIntent;
  organizationName: string | null;
  commitmentAmountRwf: number;
  investmentHorizonYears: number;
  updatedAt: string | null;
};

const DEFAULT_PROFILE: PartnerProfile = {
  participationIntent: "INVEST",
  organizationName: null,
  commitmentAmountRwf: 1_500_000,
  investmentHorizonYears: 3,
  updatedAt: null,
};

export function partnerProfileKey(userId: string) {
  return `partner_profile:${userId}`;
}

export async function getPartnerProfile(userId: string): Promise<PartnerProfile> {
  try {
    const row = await prisma.systemSetting.findUnique({
      where: { key: partnerProfileKey(userId) },
      select: { value: true },
    });
    if (!row?.value) return { ...DEFAULT_PROFILE };
    const parsed = JSON.parse(row.value) as Partial<PartnerProfile>;
    const amount = Number(parsed.commitmentAmountRwf);
    const horizon = Number(parsed.investmentHorizonYears);
    return {
      participationIntent: parsed.participationIntent === "DONATE" ? "DONATE" : "INVEST",
      organizationName:
        typeof parsed.organizationName === "string" && parsed.organizationName.trim()
          ? parsed.organizationName.trim().slice(0, 140)
          : null,
      commitmentAmountRwf:
        Number.isFinite(amount) && amount >= 0
          ? Math.min(Math.round(amount), 10_000_000_000)
          : DEFAULT_PROFILE.commitmentAmountRwf,
      investmentHorizonYears:
        Number.isFinite(horizon) && horizon >= 1 && horizon <= 5
          ? Math.round(horizon)
          : DEFAULT_PROFILE.investmentHorizonYears,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : null,
    };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

export async function savePartnerProfile(
  userId: string,
  patch: Partial<Pick<PartnerProfile, "participationIntent" | "organizationName" | "commitmentAmountRwf" | "investmentHorizonYears">>
): Promise<PartnerProfile> {
  const current = await getPartnerProfile(userId);
  const next: PartnerProfile = {
    participationIntent:
      patch.participationIntent === "DONATE" || patch.participationIntent === "INVEST"
        ? patch.participationIntent
        : current.participationIntent,
    organizationName:
      patch.organizationName !== undefined
        ? patch.organizationName && patch.organizationName.trim()
          ? patch.organizationName.trim().slice(0, 140)
          : null
        : current.organizationName,
    commitmentAmountRwf:
      patch.commitmentAmountRwf !== undefined &&
      Number.isFinite(Number(patch.commitmentAmountRwf)) &&
      Number(patch.commitmentAmountRwf) >= 0
        ? Math.min(Math.round(Number(patch.commitmentAmountRwf)), 10_000_000_000)
        : current.commitmentAmountRwf,
    investmentHorizonYears:
      patch.investmentHorizonYears !== undefined &&
      Number.isFinite(Number(patch.investmentHorizonYears))
        ? Math.min(5, Math.max(1, Math.round(Number(patch.investmentHorizonYears))))
        : current.investmentHorizonYears,
    updatedAt: new Date().toISOString(),
  };

  await prisma.systemSetting.upsert({
    where: { key: partnerProfileKey(userId) },
    create: {
      key: partnerProfileKey(userId),
      value: JSON.stringify(next),
      description: "Partner/investor profile metadata for the Partner Portal.",
      updatedById: userId,
    },
    update: {
      value: JSON.stringify(next),
      updatedById: userId,
    },
  });

  return next;
}

export type PartnerPortalOverview = {
  totalBeneficiaries: number;
  totalPigsDistributed: number;
  returnedPiglets: number;
  litterbornCount: number;
  activeCooperatives: number;
  healthyRatePct: number;
  passOnRatePct: number;
  verifiedIncomeRwf: number;
  verifiedDisbursementRwf: number;
  verifiedExpenseRwf: number;
  feedSalesVerifiedRwf: number;
  cooperatives: Array<{
    id: string;
    name: string;
    area: string;
    familiesSupported: number;
    pigsReceived: number;
    pigsReturned: number;
    returnProgressPct: number;
  }>;
  projectAreas: Array<{
    projectArea: string;
    totalBeneficiaries: number;
    female: number;
    male: number;
  }>;
};

/**
 * Returns aggregate, non-PII program impact & financial transparency numbers
 * safe to display to authenticated Partners / Investors / Donors.
 */
export async function getPartnerPortalOverview(): Promise<PartnerPortalOverview> {
  const [portal, financeGroups, feedSalesAgg, totalPigs, healthyPigs] = await Promise.all([
    getPublicPortalData(),
    prisma.financeTransaction
      .groupBy({
        by: ["type"],
        where: {
          deletedAt: null,
          status: { in: [FinanceStatus.APPROVED, FinanceStatus.COMPLETED] },
        },
        _sum: { amount: true },
      })
      .catch(() => []),
    prisma.cellFeedSale
      .aggregate({
        where: { verificationStatus: "VERIFIED" },
        _sum: { totalAmount: true },
      })
      .catch(() => ({ _sum: { totalAmount: null } })),
    prisma.pig.count({ where: { deletedAt: null } }).catch(() => 0),
    prisma.pig
      .count({
        where: {
          deletedAt: null,
          healthStatus: { in: [PigHealthStatus.HEALTHY, PigHealthStatus.RECOVERED] },
        },
      })
      .catch(() => 0),
  ]);

  let verifiedIncomeRwf = 0;
  let verifiedDisbursementRwf = 0;
  let verifiedExpenseRwf = 0;

  for (const row of financeGroups) {
    const val = Number(row._sum.amount ?? 0);
    if (row.type === FinanceType.INCOME || row.type === FinanceType.RETURN) {
      verifiedIncomeRwf += val;
    } else if (row.type === FinanceType.DISBURSEMENT) {
      verifiedDisbursementRwf += val;
    } else if (row.type === FinanceType.EXPENSE || row.type === FinanceType.FEE) {
      verifiedExpenseRwf += val;
    }
  }

  const feedSalesVerifiedRwf = Number(feedSalesAgg?._sum?.totalAmount ?? 0);
  const healthyRatePct =
    totalPigs > 0 ? Math.round((healthyPigs / totalPigs) * 100) : 0;
  const expectedPassOnTarget = Math.max(1, portal.totalPigsDistributed * 2);
  const passOnRatePct = Math.min(
    100,
    Math.round((portal.returnedPiglets / expectedPassOnTarget) * 100)
  );

  const cooperatives = portal.cooperatives
    .map((c) => {
      const target = Math.max(1, c.pigsReceived * 2);
      const returnProgressPct =
        c.pigsReceived > 0 ? Math.min(100, Math.round((c.pigsReturned / target) * 100)) : 0;
      return {
        id: c.id,
        name: c.name,
        area: [c.cell, c.sector, c.district].filter(Boolean).join(" · ") || "Gasabo District",
        familiesSupported: Math.max(c.familiesSupported, c.memberCount),
        pigsReceived: c.pigsReceived,
        pigsReturned: c.pigsReturned,
        returnProgressPct,
      };
    })
    .sort((a, b) => b.familiesSupported - a.familiesSupported);

  const projectAreas = portal.projectAreaSummaries.map((a) => ({
    projectArea: a.projectArea,
    totalBeneficiaries: a.totalBeneficiaries,
    female: a.female,
    male: a.male,
  }));

  return {
    totalBeneficiaries: portal.totalBeneficiaries,
    totalPigsDistributed: portal.totalPigsDistributed,
    returnedPiglets: portal.returnedPiglets,
    litterbornCount: portal.litterbornCount,
    activeCooperatives: portal.cooperatives.length,
    healthyRatePct,
    passOnRatePct,
    verifiedIncomeRwf: Math.round(verifiedIncomeRwf),
    verifiedDisbursementRwf: Math.round(verifiedDisbursementRwf),
    verifiedExpenseRwf: Math.round(verifiedExpenseRwf),
    feedSalesVerifiedRwf: Math.round(feedSalesVerifiedRwf),
    cooperatives,
    projectAreas,
  };
}

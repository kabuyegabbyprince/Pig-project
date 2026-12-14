import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  Repeat,
  ShieldCheck,
  Sprout,
  UserCheck,
} from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import CooperativeBeneficiariesSection from "@/components/public/cooperative-beneficiaries-section";
import { getPublicWebsiteData } from "@/components/public/public-data";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function formatShortDate(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default async function CooperativeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getPublicWebsiteData();
  const coop = data.cooperatives.find((c) => c.id === id);

  if (!coop) {
    notFound();
  }

  const linkedFamilies = data.families.filter(
    (f) =>
      f.cooperativeId === coop.id ||
      (f.cooperativeName && f.cooperativeName.toLowerCase() === coop.name.toLowerCase())
  );
  const linkedFamilyIds = linkedFamilies.map((f) => f.id);

  // Query cooperative details, privacy-safe member records, leadership, distributions, returns, and cycles
  const [
    coopRecord,
    memberUsers,
    publishedTeamMembers,
    distributions,
    returnsList,
    revolvingCycles,
  ] = await Promise.all([
    prisma.cooperative
      .findUnique({
        where: { id: coop.id },
        select: {
          id: true,
          leaderUserId: true,
          leaderName: true,
          createdByName: true,
        },
      })
      .catch(() => null),
    prisma.user
      .findMany({
        where: { cooperativeId: coop.id, deletedAt: null, isActive: true },
        select: {
          id: true,
          name: true,
          role: true,
          districtName: true,
          sectorName: true,
          cellName: true,
          villageName: true,
          createdAt: true,
        },
        orderBy: { createdAt: "asc" },
      })
      .catch(() => []),
    prisma.teamMember
      .findMany({
        where: { isPublished: true },
        select: {
          id: true,
          fullName: true,
          role: true,
          photoUrl: true,
          email: true,
          phone: true,
          showEmailPublic: true,
          showPhonePublic: true,
        },
      })
      .catch(() => []),
    prisma.pigDistribution
      .findMany({
        where:
          linkedFamilyIds.length > 0
            ? {
                OR: [
                  { beneficiaryId: { in: linkedFamilyIds } },
                  { pig: { cooperativeId: coop.id } },
                ],
              }
            : { pig: { cooperativeId: coop.id } },
        orderBy: { distributionDate: "desc" },
        select: {
          id: true,
          distributionDate: true,
          programCycle: true,
          beneficiaryId: true,
          beneficiary: {
            select: {
              id: true,
              fullName: true,
              villageStr: true,
              village: { select: { name: true } },
            },
          },
          pig: {
            select: {
              tagNumber: true,
              breed: true,
            },
          },
        },
      })
      .catch(() => []),
    linkedFamilyIds.length > 0
      ? prisma.pigReturn
          .findMany({
            where: { beneficiaryId: { in: linkedFamilyIds } },
            orderBy: { returnDate: "desc" },
            select: {
              id: true,
              returnDate: true,
              quantity: true,
              condition: true,
              veterinaryVerified: true,
              beneficiary: {
                select: {
                  id: true,
                  fullName: true,
                  villageStr: true,
                  village: { select: { name: true } },
                },
              },
            },
          })
          .catch(() => [])
      : Promise.resolve([]),
    linkedFamilyIds.length > 0
      ? prisma.revolvingCycle
          .findMany({
            where: { beneficiaryId: { in: linkedFamilyIds } },
            select: {
              expectedReturn: true,
              status: true,
            },
          })
          .catch(() => [])
      : Promise.resolve([]),
  ]);

  // Leadership resolution (strict privacy: only expose personal email/phone if published TeamMember opted in)
  const leaderMemberUser =
    memberUsers.find((u) => u.id === coopRecord?.leaderUserId) ||
    memberUsers.find((u) => u.role === "COOPERATIVE_LEADER") ||
    null;

  const leaderFullName =
    coopRecord?.leaderName?.trim() ||
    coop.leaderName?.trim() ||
    leaderMemberUser?.name ||
    coopRecord?.createdByName?.trim() ||
    "Cooperative Coordinator";

  const matchedTeamLeader = publishedTeamMembers.find(
    (tm) =>
      tm.fullName.trim().toLowerCase() === leaderFullName.toLowerCase() ||
      tm.role.toLowerCase().includes(coop.name.toLowerCase())
  );

  const leaderPosition =
    matchedTeamLeader?.role ||
    (leaderMemberUser?.role === "COOPERATIVE_LEADER"
      ? "Cooperative Leader"
      : "Cooperative Coordinator");
  const leaderPhotoUrl = matchedTeamLeader?.photoUrl || null;
  const leaderPublicEmail =
    matchedTeamLeader?.showEmailPublic && matchedTeamLeader.email
      ? matchedTeamLeader.email
      : null;
  const leaderPublicPhone =
    matchedTeamLeader?.showPhonePublic && matchedTeamLeader.phone
      ? matchedTeamLeader.phone
      : null;

  // Villages covered by this cooperative
  const combinedVillages = Array.from(
    new Set([
      ...coop.villageNames,
      ...memberUsers
        .map((m) => m.villageName?.trim())
        .filter((v): v is string => Boolean(v)),
    ])
  );

  // Pig distribution metrics & timeline
  const totalDistributed = Math.max(coop.distributionsCount, distributions.length);
  const distributionBeneficiaryIds = new Set(
    distributions.map((d) => d.beneficiaryId)
  );
  const familiesReceivingPigs =
    distributionBeneficiaryIds.size > 0
      ? distributionBeneficiaryIds.size
      : linkedFamilies.filter((f) => f.distributionsCount > 0).length;

  const latestDistributionDate =
    distributions[0]?.distributionDate ? formatShortDate(distributions[0].distributionDate) : null;
  const earliestDistributionDate =
    distributions.length > 0
      ? formatShortDate(distributions[distributions.length - 1].distributionDate)
      : null;

  const distributionStatus =
    totalDistributed === 0
      ? "Preparing First Allocation"
      : familiesReceivingPigs >= Math.max(1, linkedFamilies.length) &&
        linkedFamilies.length > 0
      ? "All Registered Households Equipped"
      : "Ongoing Household Distribution";

  // Return progress metrics (standard revolving obligation: 2 weaned piglets per cycle)
  const expectedFromCycles = revolvingCycles.reduce(
    (sum, rc) => sum + (rc.expectedReturn || 2),
    0
  );
  const totalPigsReturned = Math.max(
    coop.returnsCount,
    returnsList.reduce((sum, r) => sum + (r.quantity || 1), 0)
  );
  const expectedTotalReturns =
    expectedFromCycles > 0 ? expectedFromCycles : totalDistributed * 2;
  const stillExpectedReturns = Math.max(0, expectedTotalReturns - totalPigsReturned);
  const returnPercentage =
    expectedTotalReturns > 0
      ? Math.min(100, Math.round((totalPigsReturned / expectedTotalReturns) * 100))
      : 0;

  const relatedPhotos = data.galleryPhotos
    .filter((p) => {
      const hay = `${p.title} ${p.description || ""} ${p.location || ""}`.toLowerCase();
      return (
        hay.includes(coop.name.toLowerCase()) ||
        hay.includes(coop.cellName.toLowerCase()) ||
        (coop.districtName ? hay.includes(coop.districtName.toLowerCase()) : false)
      );
    })
    .slice(0, 6);

  const joinedLabel = new Date(coop.joinedDate).toLocaleDateString("en-GB", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const achievements: string[] = [];
  if (coop.familiesCount > 0) {
    achievements.push(
      `Active organization uniting ${coop.familiesCount} member ${
        coop.familiesCount === 1 ? "household" : "households"
      } in ${coop.cellName} Cell`
    );
  }
  if (totalDistributed > 0) {
    achievements.push(
      `Coordinated ${totalDistributed} starter pig ${
        totalDistributed === 1 ? "allocation" : "allocations"
      } among community members`
    );
  }
  if (coop.pigletsBornCount > 0) {
    achievements.push(
      `Recorded ${coop.pigletsBornCount} healthy piglets born across member farms`
    );
  }
  if (totalPigsReturned > 0) {
    achievements.push(
      `Returned ${totalPigsReturned} weaned ${
        totalPigsReturned === 1 ? "piglet" : "piglets"
      } into the community revolving fund`
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#101827] antialiased">
      <PublicNavbar activePath="/cooperatives" />

      <main className="py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Breadcrumb */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#475569]">
              <Link href="/" className="hover:text-[#101827]">
                Home
              </Link>
              <span>/</span>
              <Link href="/cooperatives" className="hover:text-[#101827]">
                Cooperatives
              </Link>
              <span>/</span>
              <span className="text-[#101827]">{coop.name}</span>
            </div>

            <Link
              href="/cooperatives"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B85400] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to All Cooperatives</span>
            </Link>
          </div>

          {/* ================================================================
              1. COOPERATIVE OVERVIEW (IMMEDIATELY VISIBLE AT TOP)
              ================================================================ */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden">
            <div className="grid lg:grid-cols-12">
              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#B85400]">
                    <Building2 className="h-4 w-4" />
                    <span>Cooperative Overview</span>
                    {coop.code && <span>&middot; Code {coop.code}</span>}
                  </div>

                  <h1 className="text-3xl font-bold tracking-tight text-[#101827] sm:text-4xl">
                    {coop.name}
                  </h1>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#475569]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 shrink-0 text-[#B85400]" />
                      <span>
                        {[
                          coop.districtName ? `${coop.districtName} District` : null,
                          coop.sectorName ? `${coop.sectorName} Sector` : null,
                          `${coop.cellName} Cell`,
                          combinedVillages.length > 0
                            ? `${combinedVillages.slice(0, 3).join(", ")} Village${
                                combinedVillages.length > 1 ? "s" : ""
                              }`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </span>

                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 shrink-0 text-[#B85400]" />
                      <span>Active since {joinedLabel}</span>
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-[#475569]">
                    {coop.description}
                  </p>
                </div>

                {/* Key Overview Metrics Immediately Visible */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-3.5">
                    <div className="text-xl font-bold text-[#101827] tabular-nums">
                      {coop.memberCount > 0 ? coop.memberCount : coop.familiesCount}
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-[#475569]">
                      Members ({coop.maxMembers} cap)
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-3.5">
                    <div className="text-xl font-bold text-[#101827] tabular-nums">
                      {linkedFamilies.length > 0
                        ? linkedFamilies.length
                        : coop.familiesCount}
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-[#475569]">
                      Beneficiary Families
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-3.5">
                    <div className="text-xl font-bold text-[#101827] tabular-nums">
                      {totalDistributed}
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-[#475569]">
                      Pigs Received
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-3.5">
                    <div className="text-xl font-bold text-[#101827] tabular-nums">
                      {totalPigsReturned}
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-[#475569]">
                      Pigs Returned
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1 rounded-xl border border-[#243047] bg-[#101827] p-3.5 text-white">
                    <div className="text-xl font-bold text-[#FF8A00] tabular-nums">
                      {coop.currentPigsCount}
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-[#CBD5E1]">
                      Pigs Being Raised
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 relative min-h-[260px] bg-[#F1F5F9]">
                {coop.photoUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={coop.photoUrl}
                    alt={coop.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#64748B]">
                    <Building2 className="h-12 w-12" />
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* ================================================================
              2, 3 & 4. LEADERSHIP + PIG DISTRIBUTION + RETURN PROGRESS
              ================================================================ */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* 2. Leadership Information */}
            <section className="lg:col-span-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
                  <UserCheck className="h-4 w-4 text-[#B85400]" />
                  <h2 className="text-base font-bold text-[#101827]">
                    Leadership Information
                  </h2>
                </div>

                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F1F5F9]">
                    {leaderPhotoUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={leaderPhotoUrl}
                        alt={leaderFullName}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#101827] text-lg font-bold text-[#FF8A00]">
                        {leaderFullName.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-[#101827] truncate">
                      {leaderFullName}
                    </h3>
                    <p className="text-xs font-semibold text-[#B85400]">
                      {leaderPosition}
                    </p>
                    <p className="mt-0.5 text-xs text-[#475569]">
                      {coop.cellName} Cell
                      {coop.districtName ? `, ${coop.districtName}` : ""}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-4 space-y-2 text-xs text-[#475569]">
                <div className="font-semibold text-[#101827]">
                  Official Cooperative Contact
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[#B85400]" />
                  <span>{leaderPublicEmail || "pigprojectfund@gmail.com"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-[#B85400]" />
                  <span>{leaderPublicPhone || "0781 219 911 (Project Desk)"}</span>
                </div>
                <Link
                  href="/contact"
                  className="inline-block pt-1 font-semibold text-[#B85400] hover:underline"
                >
                  Send Cooperative Inquiry &rarr;
                </Link>
              </div>
            </section>

            {/* 3. Pig Distribution Summary */}
            <section className="lg:col-span-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
                  <Sprout className="h-4 w-4 text-[#B85400]" />
                  <h2 className="text-base font-bold text-[#101827]">
                    Pig Distribution
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#F1F5F9] p-3.5">
                    <div className="text-2xl font-bold text-[#101827] tabular-nums">
                      {totalDistributed}
                    </div>
                    <div className="text-xs text-[#475569]">Total Distributed</div>
                  </div>
                  <div className="rounded-xl bg-[#F1F5F9] p-3.5">
                    <div className="text-2xl font-bold text-[#101827] tabular-nums">
                      {familiesReceivingPigs}
                    </div>
                    <div className="text-xs text-[#475569]">Beneficiaries Equipped</div>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
                    <span className="text-[#475569]">Distribution Status</span>
                    <span className="font-semibold text-[#B85400]">
                      {distributionStatus}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
                    <span className="text-[#475569]">First Handover</span>
                    <span className="font-semibold text-[#101827] tabular-nums">
                      {earliestDistributionDate || "Pending first allocation"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#475569]">Latest Allocation</span>
                    <span className="font-semibold text-[#101827] tabular-nums">
                      {latestDistributionDate || "—"}
                    </span>
                  </div>
                </div>
              </div>

              {distributions.length > 0 && (
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#B85400]">
                    Recent Handovers
                  </div>
                  {distributions.slice(0, 3).map((d) => (
                    <div
                      key={d.id}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="truncate font-medium text-[#101827]">
                        {d.beneficiary.fullName}
                      </span>
                      <span className="shrink-0 text-[#475569] tabular-nums">
                        {formatShortDate(d.distributionDate)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 4. Return Progress */}
            <section className="lg:col-span-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
                  <Repeat className="h-4 w-4 text-[#B85400]" />
                  <h2 className="text-base font-bold text-[#101827]">
                    Return Progress
                  </h2>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                    <span className="text-[#475569]">Revolving Return Progress</span>
                    <span className="text-[#B85400] tabular-nums">
                      {returnPercentage}%
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                    <div
                      className="h-full rounded-full bg-[#FF8A00]"
                      style={{ width: `${returnPercentage}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#F1F5F9] p-3.5">
                    <div className="text-2xl font-bold text-[#101827] tabular-nums">
                      {totalPigsReturned}
                    </div>
                    <div className="text-xs text-[#475569]">Pigs Returned</div>
                  </div>
                  <div className="rounded-xl bg-[#F1F5F9] p-3.5">
                    <div className="text-2xl font-bold text-[#101827] tabular-nums">
                      {stillExpectedReturns}
                    </div>
                    <div className="text-xs text-[#475569]">Still Expected</div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#B85400]">
                  Recent Return Records
                </div>
                {returnsList.length === 0 ? (
                  <p className="text-xs text-[#475569]">
                    No return batches logged yet; weaned piglets are due once starter
                    sows deliver.
                  </p>
                ) : (
                  returnsList.slice(0, 3).map((ret) => (
                    <div
                      key={ret.id}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="truncate font-medium text-[#101827]">
                        {ret.beneficiary.fullName} ({ret.quantity})
                      </span>
                      <span className="inline-flex items-center gap-1 shrink-0 text-[#475569] tabular-nums">
                        {ret.veterinaryVerified && (
                          <ShieldCheck className="h-3.5 w-3.5 text-[#B85400]" />
                        )}
                        <span>{formatShortDate(ret.returnDate)}</span>
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          {/* ================================================================
              5. BENEFICIARIES PHOTO LAYOUT WITH SEARCH
              ================================================================ */}
          <CooperativeBeneficiariesSection
            beneficiaries={linkedFamilies}
            memberUsers={memberUsers}
            cooperativeName={coop.name}
            cellName={coop.cellName}
          />

          {/* ================================================================
              ACHIEVEMENTS, ACTIVITIES & RELATED FIELD PHOTOGRAPHS
              ================================================================ */}
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
              <h2 className="border-b border-[#E2E8F0] pb-3 text-lg font-bold text-[#101827]">
                Cooperative Milestones
              </h2>
              {achievements.length === 0 ? (
                <p className="mt-4 text-sm text-[#475569]">
                  Cooperative milestones will appear here as distributions and litter
                  returns are recorded.
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {achievements.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[#475569]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B85400]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
              <h2 className="border-b border-[#E2E8F0] pb-3 text-lg font-bold text-[#101827]">
                Core Cooperative Activities
              </h2>
              <ul className="mt-4 space-y-3">
                {coop.mainActivities.map((act) => (
                  <li
                    key={act}
                    className="flex items-start gap-2.5 text-sm text-[#475569]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF8A00]" />
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {relatedPhotos.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#101827]">
                  Related Field Photographs
                </h2>
                {coop.districtSlug && (
                  <Link
                    href={`/locations/${coop.districtSlug}`}
                    className="text-xs font-semibold text-[#B85400] hover:underline"
                  >
                    Explore {coop.districtName} District &rarr;
                  </Link>
                )}
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {relatedPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white"
                  >
                    <div className="aspect-[4/3] bg-[#F1F5F9]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.imageUrl}
                        alt={photo.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <div className="text-xs text-[#475569]">
                        {photo.location || coop.cellName}
                      </div>
                      <div className="mt-1 text-sm font-semibold text-[#101827]">
                        {photo.title}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

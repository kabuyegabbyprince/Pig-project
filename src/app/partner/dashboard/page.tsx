import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { getCachedSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { normalizeRoleValue } from "@/lib/roles";
import { getPartnerPortalOverview, getPartnerProfile } from "@/lib/partner-portal";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import PartnerInvestorDashboard from "@/components/public/PartnerInvestorDashboard";

export const dynamic = "force-dynamic";

export default async function PartnerDashboardPage() {
  const session = await getCachedSession();
  const userId = session?.user?.id ? String(session.user.id) : "";
  const role = normalizeRoleValue(session?.user?.role as string | undefined);

  if (!userId || (role !== Role.PARTNER && role !== Role.SUPER_ADMIN)) {
    redirect("/signup?mode=signin");
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, role: true, isActive: true, deletedAt: true },
  });

  if (!dbUser || !dbUser.isActive || dbUser.deletedAt) {
    redirect("/signup?mode=signin");
  }

  const verifiedRole = normalizeRoleValue(dbUser.role);
  if (verifiedRole !== Role.PARTNER && verifiedRole !== Role.SUPER_ADMIN) {
    redirect("/signup?mode=signin");
  }

  const [profile, overview] = await Promise.all([
    getPartnerProfile(dbUser.id),
    getPartnerPortalOverview(),
  ]);

  return (
    <div className="isoko-site min-h-screen bg-[#0B121E] text-[#F5F7FB] antialiased flex flex-col">
      <PublicNavbar activePath="/partner" />
      <main className="flex-1">
        <PartnerInvestorDashboard
          userName={dbUser.name}
          userEmail={dbUser.email}
          isSuperAdminPreview={verifiedRole === Role.SUPER_ADMIN}
          initialProfile={profile}
          overview={overview}
        />
      </main>
      <PublicFooter />
    </div>
  );
}

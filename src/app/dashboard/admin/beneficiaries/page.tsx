import Link from "next/link";
import { Plus } from "lucide-react";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { getActiveUser } from "@/lib/active-user";
import { getStaffBeneficiariesWithTraceability } from "@/lib/workbook-queries";
import { AdminBeneficiariesClient } from "@/components/admin/AdminBeneficiariesClient";

export const dynamic = "force-dynamic";

export default async function BeneficiariesPage() {
  const activeUser = await getActiveUser([
    Role.SUPER_ADMIN,
    Role.PROJECT_MANAGER,
    Role.CELL_MANAGER,
    Role.COOPERATIVE_LEADER,
  ]);
  if (!activeUser) {
    redirect("/dashboard");
  }

  const isSuperAdmin = activeUser.role === Role.SUPER_ADMIN;
  const beneficiaries = await getStaffBeneficiariesWithTraceability();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-serif text-[#1c2b23]">
            Beneficiaries ({beneficiaries.length})
          </h2>
          <p className="mt-1 text-sm text-[#5d6e64]">
            Live database directory including all imported cohort households and cooperative members with source worksheet traceability.
          </p>
        </div>
        <Link
          href="/dashboard/admin/beneficiaries/new"
          className="inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-[#2c5a43] hover:bg-[#1c2b23] transition-colors"
        >
          <Plus className="-ml-1 mr-2 h-5 w-5" />
          Enroll Cooperative Beneficiary
        </Link>
      </div>

      <AdminBeneficiariesClient
        beneficiaries={beneficiaries}
        isSuperAdmin={isSuperAdmin}
      />
    </div>
  );
}

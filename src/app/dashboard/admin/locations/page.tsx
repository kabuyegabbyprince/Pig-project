import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createDistrict } from "@/app/actions/location";
import { LocationAddForm } from "@/components/LocationAddForm";
import { LocationBreadcrumb } from "@/components/LocationBreadcrumb";
import { getWorkbookDashboardAnalytics } from "@/lib/workbook-queries";
import { Calendar, MapPin, Phone, Users, AlertTriangle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function LocationsPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "SUPER_ADMIN") {
    redirect("/dashboard");
  }

  const [districts, analytics] = await Promise.all([
    prisma.district.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: { select: { sectors: true } },
      },
    }),
    getWorkbookDashboardAnalytics(),
  ]);

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-bold font-serif text-[#1c2b23]">
          Project Areas, Cooperatives &amp; Geographic Locations
        </h1>
        <p className="mt-1 text-sm text-[#5d6e64]">
          Live database overview across Project Areas, all 7 Cooperatives (with executive committees &amp; meeting days), and Rwanda administrative hierarchy.
        </p>
      </div>

      {/* Section 1: Project Areas */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#1c2b23]">
              Project Areas ({analytics.projectAreas.length})
            </h2>
            <p className="text-xs text-[#5d6e64]">
              Computed live from database beneficiary, village, cell, and cooperative records.
            </p>
          </div>
          <Link
            href="/dashboard/admin/reports#reconciliation"
            className="text-xs font-semibold text-[#FF8A00] hover:underline"
          >
            View Reconciliation Report ({analytics.mismatches.length} flags) →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {analytics.projectAreas.map((area) => (
            <div
              key={area.name}
              className="rounded-xl border border-[#d9e1d8] bg-white p-4 shadow-xs space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#1c2b23] flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#2c5a43]" />
                  {area.name}
                </span>
                <span className="text-lg font-bold text-[#FF8A00]">
                  {area.totalBeneficiaries}
                </span>
              </div>
              <div className="text-xs text-[#5d6e64] space-y-1">
                <div>
                  Male: <span className="font-semibold text-[#1c2b23]">{area.male}</span> · Female:{" "}
                  <span className="font-semibold text-[#1c2b23]">{area.female}</span>
                  {area.genderNotStated > 0 && ` · Unstated: ${area.genderNotStated}`}
                </div>
                <div>
                  16-digit IDs:{" "}
                  <span className="font-semibold text-[#2c5a43]">{area.validNationalIds}</span>
                  {area.missingNationalIds > 0 && (
                    <span className="text-amber-700"> ({area.missingNationalIds} missing)</span>
                  )}
                </div>
                <div>
                  Villages ({area.villages.length}):{" "}
                  <span className="text-[#1c2b23]">
                    {area.villages.join(", ") || "—"}
                  </span>
                </div>
                <div>
                  Cooperatives:{" "}
                  <span className="font-semibold text-[#1c2b23]">
                    {area.cooperatives.join(", ") || "None linked"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Cooperatives, Executives, Meetings & Members */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#1c2b23]">
            Cooperatives Directory ({analytics.cooperatives.length})
          </h2>
          <p className="text-xs text-[#5d6e64]">
            Shows workbook formula targets alongside raw All Beneficiaries cooperative assignments and direct DB linkages.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {analytics.cooperatives.map((coop) => (
            <div
              key={coop.id}
              className="rounded-xl border border-[#d9e1d8] bg-white p-5 shadow-xs space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#d9e1d8] pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-[#1c2b23]">{coop.name}</span>
                    {coop.code && (
                      <span className="text-[11px] font-mono bg-[#f2f5f0] border border-[#d9e1d8] px-2 py-0.5 rounded text-[#5d6e64]">
                        {coop.code}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[#5d6e64] mt-0.5">
                    Project Area / Cell: <span className="font-semibold text-[#1c2b23]">{coop.cellName}</span>
                    {coop.excelRow != null && ` · Source: Cooperatives!R${coop.excelRow}`}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {coop.cachedMemberCount != null && (
                    <span className="rounded-md bg-orange-50 px-2 py-1 font-semibold text-[#B85400]">
                      Formula/Cached: {coop.cachedMemberCount}
                    </span>
                  )}
                  <span className="rounded-md bg-[#e4ede6] px-2 py-1 font-semibold text-[#2c5a43]">
                    Raw Stated: {coop.rawStatedCoopCount}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-1 font-semibold text-slate-700">
                    DB Direct: {coop.dbLinkedMemberCount}
                  </span>
                </div>
              </div>

              {coop.rawStatedCoopCount !== (coop.cachedMemberCount ?? coop.rawStatedCoopCount) && (
                <div className="flex items-start gap-2 rounded-lg bg-amber-50/70 border border-amber-200 px-3 py-2 text-[11px] text-amber-900">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-600" />
                  <span>
                    Workbook formula evaluates {coop.formulaEvaluatedCount} rows, while raw All Beneficiaries COOPERATIVE NAME fills {coop.rawStatedCoopCount} rows verbatim.
                  </span>
                </div>
              )}

              {/* Executive Committee */}
              {coop.executives.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#5d6e64]">
                    Executive Committee ({coop.executives.length})
                  </div>
                  <div className="divide-y divide-[#d9e1d8] rounded-lg border border-[#d9e1d8] bg-[#f2f5f0]/40 text-xs">
                    {coop.executives.map((exec) => (
                      <div
                        key={exec.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
                      >
                        <div>
                          <span className="font-semibold text-[#2c5a43]">{exec.position}:</span>{" "}
                          <span className="font-medium text-[#1c2b23]">{exec.fullName}</span>
                          {exec.remark && (
                            <span className="ml-2 text-[11px] text-amber-700">({exec.remark})</span>
                          )}
                        </div>
                        <div className="font-mono text-[#5d6e64] flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          <span>{exec.phone || "—"}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Meeting Schedules */}
              {coop.meetings.length > 0 && (
                <div className="space-y-1 text-xs">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#5d6e64] flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-[#2c5a43]" />
                    <span>Meeting Schedule</span>
                  </div>
                  <ul className="space-y-1 text-[#1c2b23]">
                    {coop.meetings.map((m) => (
                      <li key={m.id}>
                        <span className="font-semibold">{m.label}:</span> {m.scheduleText}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Member list preview */}
              <details className="text-xs">
                <summary className="cursor-pointer font-semibold text-[#2c5a43] flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5" />
                  <span>
                    View Linked &amp; Formula Member Roster ({coop.members.length} records)
                  </span>
                </summary>
                <div className="mt-2 max-h-56 overflow-y-auto rounded-lg border border-[#d9e1d8] divide-y divide-[#d9e1d8]">
                  {coop.members.map((m) => (
                    <div key={m.id} className="flex items-center justify-between px-3 py-1.5">
                      <div>
                        <Link
                          href={`/dashboard/admin/beneficiaries/${m.id}`}
                          className="font-medium text-[#1c2b23] hover:text-[#FF8A00]"
                        >
                          {m.fullName}
                        </Link>
                        <span className="ml-2 text-[11px] text-[#5d6e64]">
                          {[m.cellStr, m.villageStr, m.executiveTeam].filter(Boolean).join(" · ")}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-[#5d6e64]">
                        {m.sourceRow != null ? `R${m.sourceRow}` : m.beneficiaryNumber} ·{" "}
                        {m.matchSource === "WORKBOOK_FORMULA" ? "Formula" : "DB"}
                      </span>
                    </div>
                  ))}
                  {coop.members.length === 0 && (
                    <div className="px-3 py-2 text-[#5d6e64]">No members linked.</div>
                  )}
                </div>
              </details>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: Existing Administrative Location Hierarchy */}
      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-bold text-[#1c2b23]">Administrative Locations Hierarchy</h2>
          <p className="text-xs text-[#5d6e64]">
            Navigate District → Sector → Cell → Village to manage operating areas.
          </p>
        </div>

        <LocationBreadcrumb items={[{ label: "Districts" }]} />

        <div className="bg-white shadow rounded-lg border border-[#d9e1d8] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#d9e1d8]">
              <thead className="bg-[#f2f5f0]">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-[#1c2b23] uppercase tracking-wider">
                    District
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-[#1c2b23] uppercase tracking-wider">
                    Code
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-[#1c2b23] uppercase tracking-wider">
                    Sectors
                  </th>
                  <th className="relative px-6 py-3">
                    <span className="sr-only">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-[#d9e1d8]">
                {districts.map((district) => (
                  <tr key={district.id} className="hover:bg-[#f2f5f0] transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-[#1c2b23] font-medium">
                      {district.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-[#1c2b23]">
                      {district.code || "—"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-[#5d6e64]">
                      {district._count.sectors}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Link
                        href={`/dashboard/admin/locations/districts/${district.id}`}
                        className="text-[#2c5a43] hover:text-[#1c2b23]"
                      >
                        View sectors
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {districts.length === 0 && (
            <div className="p-6 text-center text-sm text-[#5d6e64]">No districts configured yet.</div>
          )}
          <LocationAddForm action={createDistrict} nameLabel="New district" submitLabel="Add district" />
        </div>
      </section>
    </div>
  );
}

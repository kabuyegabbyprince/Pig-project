import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { getActiveUser } from "@/lib/active-user";
import { normalizeRoleValue } from "@/lib/roles";
import {
  getStaffBeneficiariesWithTraceability,
  getWorkbookDashboardAnalytics,
} from "@/lib/workbook-queries";

export const dynamic = "force-dynamic";

function csvCell(val: unknown): string {
  const s = val === null || val === undefined ? "" : String(val);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET(request: Request) {
  const actor = await getActiveUser([
    Role.SUPER_ADMIN,
    Role.FINANCE_OFFICER,
    Role.PROJECT_MANAGER,
  ]);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const role = normalizeRoleValue(actor.role);
  const canViewFullNid = role === Role.SUPER_ADMIN;
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "beneficiaries";

  if (type === "reconciliation") {
    const analytics = await getWorkbookDashboardAnalytics();
    const lines = [
      ["Severity", "Category", "Worksheet", "Excel Rows", "Subject", "Description"].map(csvCell).join(","),
      ...analytics.mismatches.map((m) =>
        [
          m.severity,
          m.category,
          m.worksheet,
          m.excelRows.join("; "),
          m.subject,
          m.description,
        ]
          .map(csvCell)
          .join(",")
      ),
    ];
    return new NextResponse(lines.join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="pig-project-reconciliation-report.csv"',
      },
    });
  }

  const rows = await getStaffBeneficiariesWithTraceability();
  const lines = [
    [
      "Beneficiary ID",
      "Source Worksheet",
      "Excel Row",
      "S/N",
      "Project Area",
      "Cell",
      "Village",
      "Full Name",
      "Gender",
      "National ID",
      "IHERENA",
      "Executive Team",
      "Raw Cooperative Name",
      "DB Cooperative/Group",
      "Contact",
      "Status",
    ]
      .map(csvCell)
      .join(","),
    ...rows.map((r) =>
      [
        r.beneficiaryNumber,
        r.sourceWorksheet ?? "",
        r.sourceRow ?? "",
        r.sourceSn ?? "",
        r.projectArea ?? "",
        r.cellStr ?? "",
        r.villageStr ?? "",
        r.fullName,
        r.gender ?? "",
        canViewFullNid
          ? r.nationalId ?? ""
          : r.nationalId
            ? `${r.nationalId.slice(0, 5)}******${r.nationalId.slice(-2)}`
            : "",
        r.iherena ?? "",
        r.executiveTeam ?? "",
        r.rawCooperativeName ?? "",
        r.savingsGroup ?? "",
        r.phone ?? "",
        r.status,
      ]
        .map(csvCell)
        .join(",")
    ),
  ];

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="pig-project-beneficiaries-directory.csv"',
    },
  });
}

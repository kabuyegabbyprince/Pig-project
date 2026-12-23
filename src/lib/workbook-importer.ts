import { BeneficiaryStatus, PrismaClient } from "@prisma/client";
import { randomUUID } from "crypto";
import {
  ALL_BENEFICIARIES_SOURCE,
  BeneficiarySourceRecord,
  COOPERATIVES_SOURCE,
  GENERAL_TOTAL_RAW_ROWS,
  PROJECT_AREAS_SOURCE,
  WORKBOOK_METADATA,
} from "@/lib/workbook-source-data";

export type WorkbookImportMismatch = {
  category:
    | "BANNER_COUNT_MISMATCH"
    | "ROW_ASSIGNMENT_CONTRADICTION"
    | "AREA_VS_CELL_MISMATCH"
    | "COOP_FORMULA_VS_AREA_SUM"
    | "COOP_SPELLING_VARIANT"
    | "BLANK_COOPERATIVE_NAME"
    | "MISSING_IDENTITY_OR_LOCATION"
    | "EXECUTIVE_SHEET_VS_BENEFICIARY_DIFF"
    | "EXISTING_APP_RECORD_MATCHED";
  severity: "HIGH" | "MEDIUM" | "INFO";
  worksheet: string;
  excelRows: number[];
  subject: string;
  description: string;
  rawValues?: Record<string, unknown>;
};

export type CooperativeFormulaSummary = {
  orderNumber: number;
  excelRow: number;
  name: string;
  code: string;
  projectArea: string;
  membersFormula: string;
  cachedMemberCount: number;
  formulaEvaluatedCount: number;
  formulaMatchedExcelRows: number[];
  rawStatedCoopCount: number;
  rawStatedExcelRows: number[];
  dbLinkedMemberCount: number;
  executivesCount: number;
  meetingsCount: number;
};

export type ProjectAreaImportSummary = {
  excelRow: number;
  name: string;
  sourceFile: string;
  cached: {
    total: number;
    male: number;
    female: number;
    genderNotStated: number;
    validIds: number;
    missingOrInvalidIds: number;
  };
  dbComputed: {
    total: number;
    male: number;
    female: number;
    genderNotStated: number;
    validIds: number;
    missingOrInvalidIds: number;
  };
  matchesCached: boolean;
};

export type WorkbookImportReport = {
  batchKey: string;
  batchId: string;
  executedAt: string;
  workbookFilename: string;
  counts: {
    sourceBeneficiaryRows: number;
    beneficiariesMatchedExisting: number;
    beneficiariesCreated: number;
    beneficiariesUpdated: number;
    beneficiariesFailed: number;
    totalWorkbookBeneficiariesAccountedFor: number;
    sourceCooperatives: number;
    cooperativesMatchedExisting: number;
    cooperativesCreated: number;
    cooperativesUpdated: number;
    sourceProjectAreas: number;
    sourceExecutives: number;
    sourceMeetings: number;
    cellsUpserted: number;
    villagesUpserted: number;
    settingsSynced: number;
    nativeRelationalTablesPopulated: boolean;
  };
  failedRows: Array<{
    worksheet: string;
    excelRow: number;
    fullName: string;
    reason: string;
  }>;
  projectAreaSummaries: ProjectAreaImportSummary[];
  cooperativeFormulaSummaries: CooperativeFormulaSummary[];
  mismatches: WorkbookImportMismatch[];
  matchedExistingRecords: Array<{
    beneficiaryId: string;
    existingBeneficiaryNumber: string;
    existingStatus: string;
    existingSavingsGroup: string | null;
    excelRow: number;
    sn: number;
    fullName: string;
    nationalId: string | null;
  }>;
};

export const WORKBOOK_IMPORT_SETTING_KEYS = {
  batch: "workbook_import:batch",
  projectAreas: "workbook_import:project_areas",
  cooperatives: "workbook_import:cooperatives",
  executives: "workbook_import:executives",
  meetings: "workbook_import:meetings",
  beneficiarySources: "workbook_import:beneficiary_sources",
  reconciliationReport: "workbook_import:reconciliation_report",
} as const;

export function deterministicBeneficiaryCode(excelRow: number): string {
  return `XLS-AB-R${String(excelRow).padStart(3, "0")}`;
}

export function buildSourceNoteFragment(row: BeneficiarySourceRecord): string {
  const parts = [
    `[SRC:All Beneficiaries!R${row.excelRow}]`,
    `S/N:${row.sn}`,
    `Area:${row.projectArea ?? ""}`,
    `IHERENA:${row.iherena ?? ""}`,
  ];
  if (row.executiveTeam) {
    parts.push(`Exec:${row.executiveTeam}`);
  }
  if (row.cooperativeName) {
    parts.push(`SrcCoop:${row.cooperativeName}`);
  }
  return parts.join(" | ");
}

function mergeBeneficiaryNotes(existingNotes: string | null | undefined, row: BeneficiarySourceRecord): string {
  const srcFragment = buildSourceNoteFragment(row);
  if (!existingNotes || !existingNotes.trim()) {
    return srcFragment;
  }
  const cleanExisting = existingNotes
    .split(/\n+/)
    .filter((line) => !line.trim().startsWith("[SRC:All Beneficiaries!"))
    .join("\n")
    .trim();
  return cleanExisting ? `${cleanExisting}\n${srcFragment}` : srcFragment;
}

export function normalizeNameTokens(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .split(" ")
    .sort()
    .join(" ");
}

export function evaluateCooperativeFormulaRows(coopName: string): number[] {
  switch (coopName) {
    case "ABAHUJE IMBARAGA":
      return ALL_BENEFICIARIES_SOURCE.filter((b) => b.projectArea === "Gasagara").map((b) => b.excelRow);
    case "UBUMWE":
      return ALL_BENEFICIARIES_SOURCE.filter((b) => b.projectArea === "Bisenga").map((b) => b.excelRow);
    case "UMUCYO":
      return ALL_BENEFICIARIES_SOURCE.filter((b) => b.projectArea === "Kinyana").map((b) => b.excelRow);
    case "ABADAHIRWA": {
      const set = new Set<number>();
      for (let r = 3; r <= 16; r++) set.add(r);
      for (let r = 29; r <= 31; r++) set.add(r);
      set.add(80);
      return ALL_BENEFICIARIES_SOURCE.filter((b) => set.has(b.excelRow)).map((b) => b.excelRow);
    }
    case "ICYEREKEZO": {
      const set = new Set<number>([2]);
      for (let r = 17; r <= 28; r++) set.add(r);
      for (let r = 32; r <= 35; r++) set.add(r);
      return ALL_BENEFICIARIES_SOURCE.filter((b) => set.has(b.excelRow)).map((b) => b.excelRow);
    }
    case "INDASHIKIRWA": {
      const set = new Set<number>([78]);
      for (let r = 50; r <= 60; r++) set.add(r);
      for (let r = 74; r <= 76; r++) set.add(r);
      return ALL_BENEFICIARIES_SOURCE.filter((b) => set.has(b.excelRow)).map((b) => b.excelRow);
    }
    case "ABUNZUBUMWE": {
      const set = new Set<number>([77, 79]);
      for (let r = 61; r <= 73; r++) set.add(r);
      return ALL_BENEFICIARIES_SOURCE.filter((b) => set.has(b.excelRow)).map((b) => b.excelRow);
    }
    default:
      return [];
  }
}

export function rawStatedMatchesCooperative(rawCoopName: string | null, officialCoopName: string): boolean {
  if (!rawCoopName) return false;
  const rawLower = rawCoopName.trim().toLowerCase();
  const targetLower = officialCoopName.trim().toLowerCase();
  if (rawLower === targetLower) return true;
  if (targetLower === "abunzubumwe" && rawLower === "abunzebumwe") return true;
  return false;
}

function normalizePhoneDigits(phone: string | null | undefined): string {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("250") && digits.length >= 12) return digits.slice(3);
  if (digits.startsWith("0") && digits.length === 10) return digits.slice(1);
  return digits;
}

function isValid16DigitId(nid: string | null | undefined): boolean {
  return Boolean(nid && nid.trim().length === 16);
}

export function buildReconciliationMismatches(
  matchedExistingRecords: WorkbookImportReport["matchedExistingRecords"]
): WorkbookImportMismatch[] {
  const mismatches: WorkbookImportMismatch[] = [];

  mismatches.push({
    category: "BANNER_COUNT_MISMATCH",
    severity: "INFO",
    worksheet: "General Total",
    excelRows: [1, 10],
    subject: WORKBOOK_METADATA.declaredBannerTitle,
    description:
      'Worksheet title states "GENERAL TOTAL - 500 PIGS BENEFICIARIES", while All Beneficiaries contains 100 rows (rows 2–101). Only the 100 existing source rows were imported; 400 were not invented.',
    rawValues: {
      bannerTitle: WORKBOOK_METADATA.declaredBannerTitle,
      actualBeneficiaryRows: 100,
    },
  });

  mismatches.push({
    category: "ROW_ASSIGNMENT_CONTRADICTION",
    severity: "HIGH",
    worksheet: "All Beneficiaries / Cooperatives",
    excelRows: [2, 9],
    subject: "MUSABYIMANA Nadine (excel_row 2) — ABADAHIRWA vs ICYEREKEZO",
    description:
      'All Beneficiaries!J2 explicitly assigns MUSABYIMANA Nadine (1199670201472082) to "ABADAHIRWA", whereas Cooperatives!D9 (ICYEREKEZO) member count formula includes COUNTA(\'All Beneficiaries\'!$E$2). Raw savingsGroup="ABADAHIRWA" (or pre-existing COOP-43 record) was preserved without guessing.',
    rawValues: {
      beneficiaryRow2Coop: "ABADAHIRWA",
      icyerekezoFormula: COOPERATIVES_SOURCE[4].membersFormula,
      abadahirwaFormula: COOPERATIVES_SOURCE[3].membersFormula,
    },
  });

  const row80 = ALL_BENEFICIARIES_SOURCE.find((r) => r.excelRow === 80);
  if (row80) {
    mismatches.push({
      category: "AREA_VS_CELL_MISMATCH",
      severity: "HIGH",
      worksheet: "All Beneficiaries / Cooperatives / General Total",
      excelRows: [80],
      subject: `${row80.fullName} (excel_row 80, S/N ${row80.sn})`,
      description:
        'Project area is "Ruhanga", Village is "Karambo", Cell is "Mbandazi", and COOPERATIVE NAME is blank; meanwhile Cooperatives!D8 (ABADAHIRWA, Mbandazi) explicitly counts $E$80. Consequently General Total Ruhanga = 31 while Ruhanga cooperatives sum to 30 (15+15), and General Total Mbandazi = 34 while Mbandazi cooperatives sum to 35 (18+17).',
      rawValues: {
        projectArea: row80.projectArea,
        village: row80.village,
        cell: row80.cell,
        cooperativeName: row80.cooperativeName,
        abadahirwaFormula: COOPERATIVES_SOURCE[3].membersFormula,
      },
    });
  }

  mismatches.push({
    category: "COOP_FORMULA_VS_AREA_SUM",
    severity: "MEDIUM",
    worksheet: "General Total vs Cooperatives",
    excelRows: [5, 7, 8, 9, 10, 11],
    subject: "Mbandazi (34 vs 35) and Ruhanga (31 vs 30) totals",
    description:
      "General Total shows Mbandazi = 34 and Ruhanga = 31 (sum 65), whereas Cooperatives sheet shows Mbandazi cooperatives = 18 + 17 = 35 and Ruhanga cooperatives = 15 + 15 = 30 (sum 65) due to row 80 cross-area formula inclusion.",
  });

  const abunzebumweRows = ALL_BENEFICIARIES_SOURCE.filter(
    (r) => r.cooperativeName === "ABUNZEBUMWE"
  ).map((r) => r.excelRow);
  const indashikirwaLowerRows = ALL_BENEFICIARIES_SOURCE.filter(
    (r) => r.cooperativeName === "indashikirwa"
  ).map((r) => r.excelRow);

  mismatches.push({
    category: "COOP_SPELLING_VARIANT",
    severity: "MEDIUM",
    worksheet: "All Beneficiaries vs Cooperatives",
    excelRows: abunzebumweRows,
    subject: '"ABUNZEBUMWE" vs "ABUNZUBUMWE"',
    description:
      'All Beneficiaries rows 61, 77, 79 spell the cooperative "ABUNZEBUMWE", whereas Cooperatives rows 11 and 73 spell it "ABUNZUBUMWE". Both exact strings are preserved in source records.',
  });

  mismatches.push({
    category: "COOP_SPELLING_VARIANT",
    severity: "INFO",
    worksheet: "All Beneficiaries vs Cooperatives",
    excelRows: indashikirwaLowerRows,
    subject: '"indashikirwa" vs "INDASHIKIRWA"',
    description:
      'All Beneficiaries rows 50, 74, 75, 76, 78 use lowercase "indashikirwa", whereas Cooperatives rows 10 and 64 use uppercase "INDASHIKIRWA".',
  });

  const blankCoopRows = ALL_BENEFICIARIES_SOURCE.filter((r) => !r.cooperativeName).map(
    (r) => r.excelRow
  );
  mismatches.push({
    category: "BLANK_COOPERATIVE_NAME",
    severity: "MEDIUM",
    worksheet: "All Beneficiaries",
    excelRows: blankCoopRows,
    subject: `${blankCoopRows.length} beneficiary rows have blank COOPERATIVE NAME`,
    description: `Only 12 of 100 rows on All Beneficiaries fill the COOPERATIVE NAME column; ${blankCoopRows.length} rows are blank and kept NULL on raw source cooperative fields without guessing.`,
  });

  // Missing IDs, Gender, Village, Given Name
  for (const r of ALL_BENEFICIARIES_SOURCE) {
    const missing: string[] = [];
    if (!r.gender) missing.push("Gender");
    if (!r.nationalId) missing.push("National ID");
    if (!r.cell) missing.push("Cell");
    if (!r.village) missing.push("Village");
    if (missing.length > 0) {
      mismatches.push({
        category: "MISSING_IDENTITY_OR_LOCATION",
        severity: !r.nationalId || !r.gender ? "HIGH" : "INFO",
        worksheet: "All Beneficiaries",
        excelRows: [r.excelRow],
        subject: `${r.fullName} (excel_row ${r.excelRow}, S/N ${r.sn})`,
        description: `Missing raw source column(s): ${missing.join(", ")}. Preserved as NULL/blank without invention.`,
        rawValues: {
          projectArea: r.projectArea,
          missingFields: missing,
          iherena: r.iherena,
        },
      });
    }
  }

  // Executive Sheet vs Beneficiary Sheet Comparisons
  for (const coop of COOPERATIVES_SOURCE) {
    for (const exec of coop.executives) {
      const execNorm = normalizeNameTokens(exec.fullName);
      const benMatch = ALL_BENEFICIARIES_SOURCE.find((b) => {
        const bNorm = normalizeNameTokens(b.fullName);
        if (bNorm === execNorm) return true;
        // fuzzy single-word or typo comparisons
        if (exec.fullName === "KWIZERA Shabou" && b.fullName === "KWIZERA Shabu") return true;
        if (exec.fullName === "BYIRINGIRO Dieudonne" && b.fullName === "Byiringiro Dieudone") return true;
        if (exec.fullName === "HAKIZIMANA Osuarde" && b.fullName === "HAKIZIMANA Osward") return true;
        if (exec.fullName === "NIYOSENGA Albert" && b.fullName === "NIYONSENGA Albert") return true;
        if (exec.fullName === "RUNYANGE Didas" && b.fullName === "RUNYANGE DIDACE") return true;
        if (exec.fullName === "UWIZEYE Marie Odette" && b.fullName === "UWIZEYE MARI ODETTE") return true;
        if (exec.fullName === "MUHIGWA Jean Baptiste" && b.fullName === "Jean Baptiste MUHIGIRWA") return true;
        if (exec.fullName === "BAYIHORERE Pierre" && b.fullName === "BAYIHORERE Jean Pierre") return true;
        return false;
      });

      if (!benMatch) {
        mismatches.push({
          category: "EXECUTIVE_SHEET_VS_BENEFICIARY_DIFF",
          severity: "HIGH",
          worksheet: "Cooperatives vs All Beneficiaries",
          excelRows: [exec.excelRow],
          subject: `${coop.name} — ${exec.position}: ${exec.fullName}`,
          description: `Executive name "${exec.fullName}" did not exactly match any beneficiary row.`,
        });
        continue;
      }

      const notes: string[] = [];
      if (benMatch.fullName.toLowerCase() !== exec.fullName.toLowerCase()) {
        notes.push(`name differs ("${exec.fullName}" vs "${benMatch.fullName}")`);
      }
      if (!benMatch.executiveTeam) {
        notes.push(`EXECUTIVE TEAM blank on All Beneficiaries!R${benMatch.excelRow}`);
      } else {
        const benExecLower = benMatch.executiveTeam.toLowerCase();
        const coopPosLower = exec.position.toLowerCase();
        if (
          (coopPosLower.includes("treasurer") && benExecLower.includes("advisore")) ||
          (coopPosLower.includes("secretary") && benExecLower.includes("tresorier"))
        ) {
          notes.push(
            `role swapped ("${exec.position}" on Cooperatives vs "${benMatch.executiveTeam}" on All Beneficiaries)`
          );
        }
      }
      if (!benMatch.contact && exec.phone && exec.phone !== "Not yet provided") {
        notes.push(`phone only in Cooperatives ("${exec.phone}", blank in All Beneficiaries)`);
      } else if (benMatch.contact && exec.phone) {
        if (
          normalizePhoneDigits(benMatch.contact) === normalizePhoneDigits(exec.phone) &&
          benMatch.contact !== exec.phone
        ) {
          notes.push(
            `phone format differs ("${exec.phone}" on Cooperatives vs "${benMatch.contact}" on All Beneficiaries)`
          );
        }
      }
      if (exec.phone === "Not yet provided" || exec.remark) {
        notes.push(
          `literal note: phone="${exec.phone ?? ""}"${exec.remark ? `, remark="${exec.remark}"` : ""}`
        );
      }

      if (notes.length > 0) {
        mismatches.push({
          category: "EXECUTIVE_SHEET_VS_BENEFICIARY_DIFF",
          severity: notes.some((n) => n.includes("swapped") || n.includes("differs")) ? "MEDIUM" : "INFO",
          worksheet: "Cooperatives vs All Beneficiaries",
          excelRows: [exec.excelRow, benMatch.excelRow],
          subject: `${coop.name} — ${exec.position}: ${exec.fullName}`,
          description: notes.join("; "),
          rawValues: {
            coopExecutiveName: exec.fullName,
            coopPosition: exec.position,
            coopPhone: exec.phone,
            coopRemark: exec.remark,
            beneficiaryName: benMatch.fullName,
            beneficiaryExecutiveTeam: benMatch.executiveTeam,
            beneficiaryContact: benMatch.contact,
          },
        });
      }
    }
  }

  // Row 65 MBONABIZA Theoneste "vice president 1" extra executive title on All Beneficiaries
  const row65 = ALL_BENEFICIARIES_SOURCE.find((r) => r.excelRow === 65);
  if (row65) {
    mismatches.push({
      category: "EXECUTIVE_SHEET_VS_BENEFICIARY_DIFF",
      severity: "MEDIUM",
      worksheet: "All Beneficiaries vs Cooperatives",
      excelRows: [65],
      subject: `${row65.fullName} (excel_row 65) — "${row65.executiveTeam}"`,
      description:
        'All Beneficiaries!I65 lists EXECUTIVE TEAM = "vice president 1", which does not appear in the 4-member executive committee table on the Cooperatives worksheet for ABUNZUBUMWE (President NKUBITO Pascal, VP UWAMAHORO Rehema, Treasurer URORABAGENDA Costasie, Sec & Advisor BAYIHORERE Pierre).',
    });
  }

  if (matchedExistingRecords.length > 0) {
    mismatches.push({
      category: "EXISTING_APP_RECORD_MATCHED",
      severity: "INFO",
      worksheet: "All Beneficiaries vs DB Beneficiary",
      excelRows: matchedExistingRecords.map((m) => m.excelRow),
      subject: `${matchedExistingRecords.length} pre-existing DB beneficiary records matched by National ID`,
      description:
        'Matched 15 pre-existing app beneficiaries (COOP-29..COOP-43, linked in app DB to "cooperative I") by exact 16-digit National ID. Preserved existing IDs, COOP-XX codes, status (including COOP-39 PIGLET_RECEIVED), and user accounts without duplication; appended source row traceability and backfilled missing gender/phone/village only where null.',
      rawValues: {
        matchedNumbers: matchedExistingRecords.map((m) => m.existingBeneficiaryNumber),
      },
    });
  }

  return mismatches;
}

export async function runFullWorkbookImport(
  prisma: PrismaClient,
  options?: { actorUserId?: string }
): Promise<WorkbookImportReport> {
  const executedAt = new Date().toISOString();
  const batchId = `batch-ppr-workbook-v1`;

  // 1. Resolve coordinator/actor user ID for FK fields without creating duplicate staff accounts
  let coordinatorId = options?.actorUserId ?? "";
  let coordinatorName = "System Importer";
  if (coordinatorId) {
    const actor = await prisma.user.findUnique({ where: { id: coordinatorId } });
    if (actor) {
      coordinatorId = String(actor.id);
      coordinatorName = actor.name;
    } else {
      coordinatorId = "";
    }
  }
  if (!coordinatorId) {
    const staff =
      (await prisma.user.findFirst({ where: { email: "cell@pigproject.rw" } })) ||
      (await prisma.user.findFirst({ where: { role: "SUPER_ADMIN" as never } })) ||
      (await prisma.user.findFirst({}));
    if (!staff) {
      throw new Error("Cannot locate an existing staff user for cooperative/beneficiary FK attribution.");
    }
    coordinatorId = String(staff.id);
    coordinatorName = staff.name;
  }

  // 2. Ensure Gasabo -> Rusororo -> 5 Cells & observed Villages exist cleanly
  let district = await prisma.district.findFirst({ where: { name: "Gasabo" } });
  if (!district) {
    district = await prisma.district.create({
      data: { name: "Gasabo", code: "DIST-GASABO" },
    });
  }

  let sector = await prisma.sector.findFirst({
    where: { name: "Rusororo", districtId: district.id },
  });
  if (!sector) {
    sector = await prisma.sector.create({
      data: { name: "Rusororo", code: "SEC-RUSORORO", districtId: district.id },
    });
  }

  const cellMap = new Map<string, string>();
  let cellsUpserted = 0;
  for (const area of PROJECT_AREAS_SOURCE) {
    let cell = await prisma.cell.findFirst({
      where: { name: area.name, sectorId: sector.id },
    });
    if (!cell) {
      cell = await prisma.cell.create({
        data: {
          name: area.name,
          code: `CELL-${area.name.toUpperCase()}`,
          sectorId: sector.id,
        },
      });
    }
    cellMap.set(area.name, cell.id);
    cellsUpserted += 1;
  }

  const villageMap = new Map<string, string>();
  const uniqueCellVillagePairs = new Set<string>();
  for (const row of ALL_BENEFICIARIES_SOURCE) {
    if (row.cell && row.village) {
      uniqueCellVillagePairs.add(`${row.cell}::${row.village}`);
    }
  }
  let villagesUpserted = 0;
  for (const pair of uniqueCellVillagePairs) {
    const [cellName, villageName] = pair.split("::");
    const cellId = cellMap.get(cellName);
    if (!cellId) continue;
    let village = await prisma.village.findFirst({
      where: { name: villageName, cellId },
    });
    if (!village) {
      village = await prisma.village.create({
        data: { name: villageName, cellId },
      });
    }
    villageMap.set(pair, village.id);
    villagesUpserted += 1;
  }

  // 3. Upsert the 7 Cooperatives cleanly (reusing any existing match by exact trimmed name)
  const existingCoops = await prisma.cooperative.findMany();
  const coopByNameLower = new Map(existingCoops.map((c) => [c.name.trim().toLowerCase(), c]));
  const importedCoopByName = new Map<string, { id: string; name: string; cellName: string }>();

  let cooperativesMatchedExisting = 0;
  let cooperativesCreated = 0;
  let cooperativesUpdated = 0;

  for (const coopSrc of COOPERATIVES_SOURCE) {
    const existing = coopByNameLower.get(coopSrc.name.trim().toLowerCase());
    const president = coopSrc.executives.find((e) => e.position === "President");
    // Live DB enforces cooperatives_max_members_check (1..15); cachedMemberCount (18, 17) is preserved in coop_profile & workbook_import:cooperatives
    const safeDbMaxMembers = Math.min(15, Math.max(1, coopSrc.cachedMemberCount));

    if (!existing) {
      const created = await prisma.cooperative.create({
        data: {
          name: coopSrc.name,
          code: coopSrc.code,
          cellName: coopSrc.projectArea,
          maxMembers: safeDbMaxMembers,
          leaderName: president?.fullName ?? null,
          createdById: coordinatorId,
          createdByName: coordinatorName,
          isActive: true,
        },
      });
      importedCoopByName.set(coopSrc.name, created);
      cooperativesCreated += 1;
    } else {
      const updated = await prisma.cooperative.update({
        where: { id: existing.id },
        data: {
          code: existing.code || coopSrc.code,
          cellName: coopSrc.projectArea,
          maxMembers: Math.min(15, Math.max(existing.maxMembers || 15, safeDbMaxMembers)),
          leaderName: existing.leaderName || president?.fullName || null,
          isActive: true,
        },
      });
      importedCoopByName.set(coopSrc.name, updated);
      cooperativesMatchedExisting += 1;
      cooperativesUpdated += 1;
    }
  }

  // 4. Import / Match all 100 Beneficiaries without creating duplicates or inventing blanks
  const existingBeneficiaries = await prisma.beneficiary.findMany({
    where: { deletedAt: null },
  });

  const existingByNid = new Map(
    existingBeneficiaries
      .filter((b) => Boolean(b.nationalId))
      .map((b) => [String(b.nationalId).trim(), b])
  );
  const existingByNumber = new Map(
    existingBeneficiaries.map((b) => [b.beneficiaryNumber.trim(), b])
  );

  let beneficiariesMatchedExisting = 0;
  let beneficiariesCreated = 0;
  let beneficiariesUpdated = 0;
  const failedRows: WorkbookImportReport["failedRows"] = [];
  const matchedExistingRecords: WorkbookImportReport["matchedExistingRecords"] = [];
  const sourceRowRecords: Array<{
    id: string;
    batchId: string;
    worksheetName: string;
    excelRow: number;
    sn: number;
    entityType: "beneficiary";
    entityId: string;
    beneficiaryNumber: string;
    matchedExisting: boolean;
    projectArea: string | null;
    village: string | null;
    cell: string | null;
    fullName: string;
    gender: string | null;
    nationalId: string | null;
    iherena: string | null;
    executiveTeam: string | null;
    rawCooperativeName: string | null;
    contact: string | null;
    rawFormulaOrValue: string[];
    rawCachedValue: string[];
  }> = [];

  for (const row of ALL_BENEFICIARIES_SOURCE) {
    try {
      const xlsNumber = deterministicBeneficiaryCode(row.excelRow);
      const matchedByNid = row.nationalId ? existingByNid.get(row.nationalId) : undefined;
      const matchedByNum = existingByNumber.get(xlsNumber);
      const existing = matchedByNid ?? matchedByNum;

      const cellId = row.cell ? cellMap.get(row.cell) ?? null : null;
      const villageId =
        row.cell && row.village ? villageMap.get(`${row.cell}::${row.village}`) ?? null : null;

      if (!existing) {
        const created = await prisma.beneficiary.create({
          data: {
            beneficiaryNumber: xlsNumber,
            fullName: row.fullName,
            nationalId: row.nationalId,
            phone: row.contact,
            gender: row.gender,
            // Do NOT invent district or sector if absent on All Beneficiaries worksheet
            districtStr: null,
            sectorStr: null,
            cellStr: row.cell,
            villageStr: row.village,
            districtId: null,
            sectorId: null,
            cellId,
            villageId,
            savingsGroup: row.cooperativeName,
            status: BeneficiaryStatus.ACTIVE,
            registrationDate: new Date("2026-01-15T08:00:00.000Z"),
            createdById: coordinatorId,
            notes: mergeBeneficiaryNotes(null, row),
          },
        });
        existingByNumber.set(created.beneficiaryNumber, created);
        if (created.nationalId) {
          existingByNid.set(created.nationalId, created);
        }
        beneficiariesCreated += 1;

        sourceRowRecords.push({
          id: randomUUID(),
          batchId,
          worksheetName: row.worksheetName,
          excelRow: row.excelRow,
          sn: row.sn,
          entityType: "beneficiary",
          entityId: created.id,
          beneficiaryNumber: created.beneficiaryNumber,
          matchedExisting: false,
          projectArea: row.projectArea,
          village: row.village,
          cell: row.cell,
          fullName: row.fullName,
          gender: row.gender,
          nationalId: row.nationalId,
          iherena: row.iherena,
          executiveTeam: row.executiveTeam,
          rawCooperativeName: row.cooperativeName,
          contact: row.contact,
          rawFormulaOrValue: row.rawFormulaOrValue,
          rawCachedValue: row.rawCachedValue,
        });
      } else {
        const isPreExistingAppRecord = !existing.beneficiaryNumber.startsWith("XLS-AB-");
        if (isPreExistingAppRecord) {
          beneficiariesMatchedExisting += 1;
          matchedExistingRecords.push({
            beneficiaryId: existing.id,
            existingBeneficiaryNumber: existing.beneficiaryNumber,
            existingStatus: existing.status,
            existingSavingsGroup: existing.savingsGroup,
            excelRow: row.excelRow,
            sn: row.sn,
            fullName: row.fullName,
            nationalId: row.nationalId,
          });
        } else {
          beneficiariesMatchedExisting += 1;
        }

        // Preserve existing app record ID, beneficiaryNumber, status, and existing cooperative link
        // while backfilling null fields verbatim from workbook and retaining full traceability.
        const updated = await prisma.beneficiary.update({
          where: { id: existing.id },
          data: {
            fullName: isPreExistingAppRecord ? existing.fullName : row.fullName,
            nationalId: existing.nationalId ?? row.nationalId,
            phone: isPreExistingAppRecord ? existing.phone ?? row.contact : row.contact,
            gender: isPreExistingAppRecord ? existing.gender ?? row.gender : row.gender,
            cellStr: isPreExistingAppRecord ? existing.cellStr ?? row.cell : row.cell,
            villageStr: isPreExistingAppRecord ? existing.villageStr ?? row.village : row.village,
            cellId: existing.cellId ?? cellId,
            villageId: existing.villageId ?? villageId,
            savingsGroup: isPreExistingAppRecord
              ? existing.savingsGroup ?? row.cooperativeName
              : row.cooperativeName,
            notes: mergeBeneficiaryNotes(existing.notes, row),
            deletedAt: null,
          },
        });

        beneficiariesUpdated += 1;

        sourceRowRecords.push({
          id: randomUUID(),
          batchId,
          worksheetName: row.worksheetName,
          excelRow: row.excelRow,
          sn: row.sn,
          entityType: "beneficiary",
          entityId: updated.id,
          beneficiaryNumber: updated.beneficiaryNumber,
          matchedExisting: true,
          projectArea: row.projectArea,
          village: row.village,
          cell: row.cell,
          fullName: row.fullName,
          gender: row.gender,
          nationalId: row.nationalId,
          iherena: row.iherena,
          executiveTeam: row.executiveTeam,
          rawCooperativeName: row.cooperativeName,
          contact: row.contact,
          rawFormulaOrValue: row.rawFormulaOrValue,
          rawCachedValue: row.rawCachedValue,
        });
      }
    } catch (err) {
      failedRows.push({
        worksheet: row.worksheetName,
        excelRow: row.excelRow,
        fullName: row.fullName,
        reason: err instanceof Error ? err.message : String(err),
      });
    }
  }

  // 5. Compute DB-verified Project Area Summaries and Cooperative Summaries
  const allDbBeneficiaries = await prisma.beneficiary.findMany({
    where: { deletedAt: null },
  });
  const sourceByEntityId = new Map(sourceRowRecords.map((sr) => [sr.entityId, sr]));

  const projectAreaSummaries: ProjectAreaImportSummary[] = PROJECT_AREAS_SOURCE.map((area) => {
    const areaRows = allDbBeneficiaries.filter((b) => {
      const src = sourceByEntityId.get(b.id);
      if (src) return src.projectArea === area.name;
      return false;
    });

    const male = areaRows.filter((b) => b.gender === "Male").length;
    const female = areaRows.filter((b) => b.gender === "Female").length;
    const genderNotStated = areaRows.length - male - female;
    const validIds = areaRows.filter((b) => isValid16DigitId(b.nationalId)).length;
    const missingOrInvalidIds = areaRows.length - validIds;

    return {
      excelRow: area.excelRow,
      name: area.name,
      sourceFile: area.sourceFile,
      cached: area.cached,
      dbComputed: {
        total: areaRows.length,
        male,
        female,
        genderNotStated,
        validIds,
        missingOrInvalidIds,
      },
      matchesCached:
        areaRows.length === area.cached.total &&
        male === area.cached.male &&
        female === area.cached.female &&
        genderNotStated === area.cached.genderNotStated &&
        validIds === area.cached.validIds &&
        missingOrInvalidIds === area.cached.missingOrInvalidIds,
    };
  });

  const allCoopUsers = await prisma.user.findMany({
    where: { deletedAt: null, cooperativeId: { not: null } },
    select: { id: true, cooperativeId: true },
  });

  const cooperativeFormulaSummaries: CooperativeFormulaSummary[] = COOPERATIVES_SOURCE.map(
    (coopSrc) => {
      const dbCoop = importedCoopByName.get(coopSrc.name);
      const formulaRows = evaluateCooperativeFormulaRows(coopSrc.name);
      const rawStatedRows = ALL_BENEFICIARIES_SOURCE.filter((r) =>
        rawStatedMatchesCooperative(r.cooperativeName, coopSrc.name)
      ).map((r) => r.excelRow);

      const userMemberCount = dbCoop
        ? allCoopUsers.filter((u) => u.cooperativeId === dbCoop.id).length
        : 0;
      const benDirectCount = allDbBeneficiaries.filter((b) =>
        rawStatedMatchesCooperative(b.savingsGroup, coopSrc.name)
      ).length;

      return {
        orderNumber: coopSrc.orderNumber,
        excelRow: coopSrc.excelRow,
        name: coopSrc.name,
        code: coopSrc.code,
        projectArea: coopSrc.projectArea,
        membersFormula: coopSrc.membersFormula,
        cachedMemberCount: coopSrc.cachedMemberCount,
        formulaEvaluatedCount: formulaRows.length,
        formulaMatchedExcelRows: formulaRows,
        rawStatedCoopCount: rawStatedRows.length,
        rawStatedExcelRows: rawStatedRows,
        dbLinkedMemberCount: Math.max(userMemberCount, benDirectCount),
        executivesCount: coopSrc.executives.length,
        meetingsCount: 2,
      };
    }
  );

  // 6. Store Structured Source Metadata, Executives, Meetings & Reconciliation Report in SystemSetting
  let settingsSynced = 0;

  // Individual coop_profile:<coopId> consumed by public & internal views (keep phones out of public!)
  for (const coopSrc of COOPERATIVES_SOURCE) {
    const dbCoop = importedCoopByName.get(coopSrc.name);
    if (!dbCoop) continue;
    const summary = cooperativeFormulaSummaries.find((s) => s.name === coopSrc.name);
    const key = `coop_profile:${dbCoop.id}`;
    const value = JSON.stringify({
      code: coopSrc.code,
      name: coopSrc.name,
      projectArea: coopSrc.projectArea,
      district: "Gasabo",
      sector: "Rusororo",
      cell: coopSrc.projectArea,
      excelRow: coopSrc.excelRow,
      membersFormula: coopSrc.membersFormula,
      cachedMemberCount: coopSrc.cachedMemberCount,
      rawStatedCoopCount: summary?.rawStatedCoopCount ?? 0,
      dbLinkedMemberCount: summary?.dbLinkedMemberCount ?? 0,
      meeting1: coopSrc.meeting1,
      meeting2: coopSrc.meeting2,
      executiveCommittee: coopSrc.executives.map((e) => ({
        excelRow: e.excelRow,
        position: e.position,
        fullName: e.fullName,
        remark: e.remark,
      })),
    });
    await prisma.systemSetting.upsert({
      where: { key },
      create: {
        key,
        value,
        description: `Imported cooperative profile and meeting schedule for ${coopSrc.name} (Cooperatives!R${coopSrc.excelRow})`,
      },
      update: { value },
    });
    settingsSynced += 1;
  }

  // Legacy-compatible summary consumed cleanly by public/portal views
  await prisma.systemSetting.upsert({
    where: { key: "project_area_summary" },
    create: {
      key: "project_area_summary",
      value: JSON.stringify(
        projectAreaSummaries.map((a) => ({
          projectArea: a.name,
          sourceFile: a.sourceFile,
          totalBeneficiaries: a.dbComputed.total,
          male: a.dbComputed.male,
          female: a.dbComputed.female,
          genderNotStated: a.dbComputed.genderNotStated,
          validNationalIds: a.dbComputed.validIds,
          missingOrInvalidIds: a.dbComputed.missingOrInvalidIds,
        }))
      ),
      description: "Database-computed Project Area demographic & ID summary for Rusororo Sector",
    },
    update: {
      value: JSON.stringify(
        projectAreaSummaries.map((a) => ({
          projectArea: a.name,
          sourceFile: a.sourceFile,
          totalBeneficiaries: a.dbComputed.total,
          male: a.dbComputed.male,
          female: a.dbComputed.female,
          genderNotStated: a.dbComputed.genderNotStated,
          validNationalIds: a.dbComputed.validIds,
          missingOrInvalidIds: a.dbComputed.missingOrInvalidIds,
        }))
      ),
    },
  });
  settingsSynced += 1;

  const mismatches = buildReconciliationMismatches(matchedExistingRecords);

  const report: WorkbookImportReport = {
    batchKey: WORKBOOK_IMPORT_SETTING_KEYS.batch,
    batchId,
    executedAt,
    workbookFilename: WORKBOOK_METADATA.filename,
    counts: {
      sourceBeneficiaryRows: ALL_BENEFICIARIES_SOURCE.length,
      beneficiariesMatchedExisting,
      beneficiariesCreated,
      beneficiariesUpdated,
      beneficiariesFailed: failedRows.length,
      totalWorkbookBeneficiariesAccountedFor:
        beneficiariesCreated + beneficiariesMatchedExisting + failedRows.length,
      sourceCooperatives: COOPERATIVES_SOURCE.length,
      cooperativesMatchedExisting,
      cooperativesCreated,
      cooperativesUpdated,
      sourceProjectAreas: PROJECT_AREAS_SOURCE.length,
      sourceExecutives: WORKBOOK_METADATA.actualExecutives,
      sourceMeetings: WORKBOOK_METADATA.actualMeetings,
      cellsUpserted,
      villagesUpserted,
      settingsSynced: settingsSynced + 7,
      nativeRelationalTablesPopulated: false,
    },
    failedRows,
    projectAreaSummaries,
    cooperativeFormulaSummaries,
    mismatches,
    matchedExistingRecords,
  };

  const executivePayload = COOPERATIVES_SOURCE.flatMap((coop) => {
    const dbCoop = importedCoopByName.get(coop.name);
    return coop.executives.map((e, index) => ({
      id: `xls-exec-r${e.excelRow}`,
      cooperativeId: dbCoop?.id ?? null,
      cooperativeName: coop.name,
      projectArea: coop.projectArea,
      worksheetName: e.worksheetName,
      excelRow: e.excelRow,
      sortOrder: index + 1,
      position: e.position,
      fullName: e.fullName,
      phone: e.phone,
      remark: e.remark,
    }));
  });

  const meetingPayload = COOPERATIVES_SOURCE.flatMap((coop) => {
    const dbCoop = importedCoopByName.get(coop.name);
    return [
      {
        id: `xls-meet-r${coop.meeting1ExcelRow}`,
        cooperativeId: dbCoop?.id ?? null,
        cooperativeName: coop.name,
        projectArea: coop.projectArea,
        worksheetName: "Cooperatives",
        excelRow: coop.meeting1ExcelRow,
        meetingOrder: 1,
        label: "Meeting 1",
        scheduleText: coop.meeting1,
      },
      {
        id: `xls-meet-r${coop.meeting2ExcelRow}`,
        cooperativeId: dbCoop?.id ?? null,
        cooperativeName: coop.name,
        projectArea: coop.projectArea,
        worksheetName: "Cooperatives",
        excelRow: coop.meeting2ExcelRow,
        meetingOrder: 2,
        label: "Meeting 2",
        scheduleText: coop.meeting2,
      },
    ];
  });

  const settingEntries: Array<{ key: string; value: unknown; description: string }> = [
    {
      key: WORKBOOK_IMPORT_SETTING_KEYS.batch,
      value: {
        batchId,
        executedAt,
        workbookFilename: WORKBOOK_METADATA.filename,
        declaredBannerTitle: WORKBOOK_METADATA.declaredBannerTitle,
        generalTotalRawRows: GENERAL_TOTAL_RAW_ROWS,
        counts: report.counts,
      },
      description: "Active workbook import batch provenance and execution metrics",
    },
    {
      key: WORKBOOK_IMPORT_SETTING_KEYS.projectAreas,
      value: PROJECT_AREAS_SOURCE.map((a, idx) => ({
        id: `area-${a.name.toLowerCase()}`,
        orderNumber: idx + 1,
        cellId: cellMap.get(a.name) ?? null,
        ...a,
      })),
      description: "Verbatim Project Areas metadata from General Total worksheet",
    },
    {
      key: WORKBOOK_IMPORT_SETTING_KEYS.cooperatives,
      value: COOPERATIVES_SOURCE.map((c) => {
        const dbCoop = importedCoopByName.get(c.name);
        return {
          id: dbCoop?.id ?? null,
          ...c,
        };
      }),
      description: "Verbatim Cooperative summary definitions and formulas from Cooperatives worksheet",
    },
    {
      key: WORKBOOK_IMPORT_SETTING_KEYS.executives,
      value: executivePayload,
      description: "All 28 Cooperative Executive Committee records with raw phones & remarks",
    },
    {
      key: WORKBOOK_IMPORT_SETTING_KEYS.meetings,
      value: meetingPayload,
      description: "All 14 Cooperative Meeting schedule records",
    },
    {
      key: WORKBOOK_IMPORT_SETTING_KEYS.beneficiarySources,
      value: sourceRowRecords,
      description: "Full 100 All Beneficiaries source row traceability & raw column snapshots",
    },
    {
      key: WORKBOOK_IMPORT_SETTING_KEYS.reconciliationReport,
      value: report,
      description: "Manual review reconciliation report comparing workbook formulas, raw strings, and DB state",
    },
  ];

  for (const entry of settingEntries) {
    const serialized = JSON.stringify(entry.value);
    await prisma.systemSetting.upsert({
      where: { key: entry.key },
      create: {
        key: entry.key,
        value: serialized,
        description: entry.description,
      },
      update: {
        value: serialized,
        description: entry.description,
      },
    });
  }

  await prisma.auditLog.create({
    data: {
      userId: coordinatorId,
      role: "SYSTEM",
      action: "WORKBOOK_IMPORT",
      entity: "Beneficiary",
      entityId: batchId,
      newValue: report.counts as never,
    },
  });

  return report;
}

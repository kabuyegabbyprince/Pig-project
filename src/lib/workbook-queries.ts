import { prisma } from "@/lib/prisma";
import {
  WORKBOOK_IMPORT_SETTING_KEYS,
  evaluateCooperativeFormulaRows,
  rawStatedMatchesCooperative,
  type WorkbookImportMismatch,
  type WorkbookImportReport,
} from "@/lib/workbook-importer";

export interface EnrichedBeneficiaryRow {
  id: string;
  beneficiaryNumber: string;
  fullName: string;
  nationalId: string | null;
  phone: string | null;
  gender: string | null;
  districtStr: string | null;
  sectorStr: string | null;
  cellStr: string | null;
  villageStr: string | null;
  savingsGroup: string | null;
  status: string;
  registrationDate: string;
  notes: string | null;
  projectArea: string | null;
  iherena: string | null;
  executiveTeam: string | null;
  rawCooperativeName: string | null;
  sourceWorksheet: string | null;
  sourceRow: number | null;
  sourceSn: number | null;
  distributedPigs: number;
  returnedPiglets: number;
  isCooperativeLeader: boolean;
}

export interface LiveProjectAreaMetric {
  name: string;
  sourceFile: string | null;
  excelRow: number | null;
  totalBeneficiaries: number;
  male: number;
  female: number;
  genderNotStated: number;
  validNationalIds: number;
  missingNationalIds: number;
  missingVillages: number;
  missingCells: number;
  cachedTotal: number | null;
  villages: string[];
  cells: string[];
  cooperatives: string[];
}

export interface LiveCooperativeDetail {
  id: string;
  name: string;
  code: string | null;
  cellName: string;
  maxMembers: number;
  leaderName: string | null;
  excelRow: number | null;
  membersFormula: string | null;
  cachedMemberCount: number | null;
  formulaEvaluatedCount: number;
  rawStatedCoopCount: number;
  dbLinkedMemberCount: number;
  effectiveMemberCount: number;
  executives: Array<{
    id: string;
    excelRow: number;
    position: string;
    fullName: string;
    phone: string | null;
    remark: string | null;
  }>;
  meetings: Array<{
    id: string;
    excelRow: number;
    meetingOrder: number;
    label: string;
    scheduleText: string;
  }>;
  members: Array<{
    id: string;
    beneficiaryNumber: string;
    fullName: string;
    gender: string | null;
    cellStr: string | null;
    villageStr: string | null;
    executiveTeam: string | null;
    sourceRow: number | null;
    status: string;
    matchSource: "DB_SAVINGS_GROUP" | "WORKBOOK_FORMULA" | "USER_LINK";
  }>;
}

export interface WorkbookDashboardAnalytics {
  totalDbBeneficiaries: number;
  workbookLinkedCount: number;
  maleCount: number;
  femaleCount: number;
  genderNotStatedCount: number;
  valid16DigitIdCount: number;
  missingOrInvalidIdCount: number;
  missingVillageCount: number;
  missingCellCount: number;
  missingPhoneCount: number;
  blankRawCoopCount: number;
  projectAreas: LiveProjectAreaMetric[];
  cooperatives: LiveCooperativeDetail[];
  mismatches: WorkbookImportMismatch[];
  batchExecutedAt: string | null;
  workbookFilename: string | null;
}

function parseNotesTraceability(notes: string | null | undefined): {
  sourceWorksheet: string | null;
  sourceRow: number | null;
  sn: number | null;
  projectArea: string | null;
  iherena: string | null;
  executiveTeam: string | null;
  rawCooperativeName: string | null;
} {
  if (!notes) {
    return {
      sourceWorksheet: null,
      sourceRow: null,
      sn: null,
      projectArea: null,
      iherena: null,
      executiveTeam: null,
      rawCooperativeName: null,
    };
  }
  const srcMatch = notes.match(/\[SRC:([^!\]]+)!R(\d+)\]/i);
  const snMatch = notes.match(/(?:^|\|\s*)S\/N[:\s]+(\d+)/i);
  const areaMatch = notes.match(/(?:^|\|\s*)Area:([^|\n]+)/i) || notes.match(/(?:^|\|\s*)Project Area:\s*([^|\n]+)/i);
  const iherenaMatch = notes.match(/(?:^|\|\s*)IHERENA:([^|\n]*)/i);
  const execMatch = notes.match(/(?:^|\|\s*)Exec:([^|\n]*)/i) || notes.match(/(?:^|\|\s*)Executive:\s*([^|\n]*)/i);
  const coopMatch = notes.match(/(?:^|\|\s*)SrcCoop:([^|\n]*)/i);

  return {
    sourceWorksheet: srcMatch ? srcMatch[1].trim() : null,
    sourceRow: srcMatch ? parseInt(srcMatch[2], 10) : null,
    sn: snMatch ? parseInt(snMatch[1], 10) : null,
    projectArea: areaMatch ? areaMatch[1].trim() || null : null,
    iherena: iherenaMatch ? iherenaMatch[1].trim() || null : null,
    executiveTeam: execMatch ? execMatch[1].trim() || null : null,
    rawCooperativeName: coopMatch ? coopMatch[1].trim() || null : null,
  };
}

function parseJsonSetting<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function getStaffBeneficiariesWithTraceability(): Promise<EnrichedBeneficiaryRow[]> {
  const [beneficiaries, coopUsers, settingSources] = await Promise.all([
    prisma.beneficiary.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
      include: {
        distributions: { select: { id: true } },
        returns: { select: { quantity: true } },
      },
    }),
    prisma.user.findMany({
      where: {
        deletedAt: null,
        role: { in: ["COOPERATIVE_MEMBER" as never, "COOPERATIVE_LEADER" as never] },
      },
      select: { id: true, role: true },
    }),
    prisma.systemSetting
      .findUnique({
        where: { key: WORKBOOK_IMPORT_SETTING_KEYS.beneficiarySources },
        select: { value: true },
      })
      .catch(() => null),
  ]);

  const leaderIds = new Set(
    coopUsers
      .filter((u) => String(u.role).toUpperCase() === "COOPERATIVE_LEADER")
      .map((u) => String(u.id))
  );

  const sourceList = parseJsonSetting<
    Array<{
      entityId?: string;
      worksheetName?: string;
      excelRow?: number;
      sn?: number;
      projectArea?: string | null;
      iherena?: string | null;
      executiveTeam?: string | null;
      rawCooperativeName?: string | null;
    }>
  >(settingSources?.value, []);
  const sourceByEntityId = new Map(
    sourceList.filter((s) => s.entityId).map((s) => [String(s.entityId), s])
  );

  const rows: EnrichedBeneficiaryRow[] = beneficiaries.map((b) => {
    const stored = sourceByEntityId.get(b.id);
    const parsed = parseNotesTraceability(b.notes);
    const memberId = b.beneficiaryNumber.startsWith("COOP-")
      ? b.beneficiaryNumber.slice(5)
      : "";

    return {
      id: b.id,
      beneficiaryNumber: b.beneficiaryNumber,
      fullName: b.fullName,
      nationalId: b.nationalId ?? null,
      phone: b.phone ?? null,
      gender: b.gender ?? null,
      districtStr: b.districtStr ?? null,
      sectorStr: b.sectorStr ?? null,
      cellStr: b.cellStr ?? null,
      villageStr: b.villageStr ?? null,
      savingsGroup: b.savingsGroup ?? null,
      status: String(b.status),
      registrationDate:
        b.registrationDate instanceof Date
          ? b.registrationDate.toISOString()
          : String(b.registrationDate),
      notes: b.notes ?? null,
      projectArea: stored?.projectArea ?? parsed.projectArea ?? b.cellStr ?? null,
      iherena: stored?.iherena ?? parsed.iherena ?? null,
      executiveTeam: stored?.executiveTeam ?? parsed.executiveTeam ?? null,
      rawCooperativeName:
        stored?.rawCooperativeName ?? parsed.rawCooperativeName ?? b.savingsGroup ?? null,
      sourceWorksheet: stored?.worksheetName ?? parsed.sourceWorksheet ?? null,
      sourceRow: stored?.excelRow ?? parsed.sourceRow ?? null,
      sourceSn: stored?.sn ?? parsed.sn ?? null,
      distributedPigs: b.distributions.length,
      returnedPiglets: b.returns.reduce((s, r) => s + (r.quantity || 0), 0),
      isCooperativeLeader:
        Boolean(memberId && leaderIds.has(memberId)) ||
        Boolean((stored?.executiveTeam ?? parsed.executiveTeam)?.toLowerCase().includes("president")),
    };
  });

  rows.sort((a, b) => {
    if (a.sourceSn != null && b.sourceSn != null) return a.sourceSn - b.sourceSn;
    if (a.sourceSn != null) return -1;
    if (b.sourceSn != null) return 1;
    return a.fullName.localeCompare(b.fullName);
  });

  return rows;
}

export async function getWorkbookDashboardAnalytics(): Promise<WorkbookDashboardAnalytics> {
  const [rows, coops, coopUsers, settings] = await Promise.all([
    getStaffBeneficiariesWithTraceability(),
    prisma.cooperative.findMany({ where: { isActive: true }, orderBy: { createdAt: "asc" } }),
    prisma.user.findMany({
      where: { deletedAt: null, cooperativeId: { not: null } },
      select: { id: true, cooperativeId: true },
    }),
    prisma.systemSetting
      .findMany({
        where: {
          key: {
            in: [
              WORKBOOK_IMPORT_SETTING_KEYS.batch,
              WORKBOOK_IMPORT_SETTING_KEYS.projectAreas,
              WORKBOOK_IMPORT_SETTING_KEYS.cooperatives,
              WORKBOOK_IMPORT_SETTING_KEYS.executives,
              WORKBOOK_IMPORT_SETTING_KEYS.meetings,
              WORKBOOK_IMPORT_SETTING_KEYS.reconciliationReport,
            ],
          },
        },
        select: { key: true, value: true },
      })
      .catch(() => []),
  ]);

  const settingMap = new Map(settings.map((s) => [s.key, s.value]));
  const batchMeta = parseJsonSetting<{
    executedAt?: string;
    workbookFilename?: string;
  }>(settingMap.get(WORKBOOK_IMPORT_SETTING_KEYS.batch), {});
  const areaSources = parseJsonSetting<
    Array<{
      excelRow: number;
      name: string;
      sourceFile: string;
      cached: { total: number };
    }>
  >(settingMap.get(WORKBOOK_IMPORT_SETTING_KEYS.projectAreas), []);
  const coopSources = parseJsonSetting<
    Array<{
      id?: string | null;
      excelRow: number;
      name: string;
      code: string;
      projectArea: string;
      membersFormula: string;
      cachedMemberCount: number;
    }>
  >(settingMap.get(WORKBOOK_IMPORT_SETTING_KEYS.cooperatives), []);
  const execSources = parseJsonSetting<
    Array<{
      id: string;
      cooperativeId: string | null;
      cooperativeName: string;
      excelRow: number;
      sortOrder: number;
      position: string;
      fullName: string;
      phone: string | null;
      remark: string | null;
    }>
  >(settingMap.get(WORKBOOK_IMPORT_SETTING_KEYS.executives), []);
  const meetingSources = parseJsonSetting<
    Array<{
      id: string;
      cooperativeId: string | null;
      cooperativeName: string;
      excelRow: number;
      meetingOrder: number;
      label: string;
      scheduleText: string;
    }>
  >(settingMap.get(WORKBOOK_IMPORT_SETTING_KEYS.meetings), []);
  const reconciliation = parseJsonSetting<Partial<WorkbookImportReport>>(
    settingMap.get(WORKBOOK_IMPORT_SETTING_KEYS.reconciliationReport),
    {}
  );

  // Compute aggregate DB demographics from live Beneficiary rows
  const maleCount = rows.filter((r) => r.gender === "Male").length;
  const femaleCount = rows.filter((r) => r.gender === "Female").length;
  const genderNotStatedCount = rows.length - maleCount - femaleCount;
  const valid16DigitIdCount = rows.filter(
    (r) => Boolean(r.nationalId && r.nationalId.trim().length === 16)
  ).length;
  const missingOrInvalidIdCount = rows.length - valid16DigitIdCount;
  const missingVillageCount = rows.filter((r) => !r.villageStr).length;
  const missingCellCount = rows.filter((r) => !r.cellStr).length;
  const missingPhoneCount = rows.filter((r) => !r.phone).length;
  const blankRawCoopCount = rows.filter((r) => !r.rawCooperativeName).length;
  const workbookLinkedCount = rows.filter((r) => r.sourceRow !== null).length;

  // Compute live Project Area metrics
  const areaNames = new Set<string>(areaSources.map((a) => a.name));
  for (const r of rows) {
    if (r.projectArea) areaNames.add(r.projectArea);
  }

  const projectAreas: LiveProjectAreaMetric[] = Array.from(areaNames).map((name) => {
    const src = areaSources.find((a) => a.name === name);
    const areaRows = rows.filter((r) => r.projectArea === name);
    const male = areaRows.filter((r) => r.gender === "Male").length;
    const female = areaRows.filter((r) => r.gender === "Female").length;
    const validIds = areaRows.filter(
      (r) => Boolean(r.nationalId && r.nationalId.trim().length === 16)
    ).length;

    const areaCoops = coops
      .filter((c) => c.cellName.trim().toLowerCase() === name.trim().toLowerCase())
      .map((c) => c.name);

    return {
      name,
      sourceFile: src?.sourceFile ?? null,
      excelRow: src?.excelRow ?? null,
      totalBeneficiaries: areaRows.length,
      male,
      female,
      genderNotStated: areaRows.length - male - female,
      validNationalIds: validIds,
      missingNationalIds: areaRows.length - validIds,
      missingVillages: areaRows.filter((r) => !r.villageStr).length,
      missingCells: areaRows.filter((r) => !r.cellStr).length,
      cachedTotal: src?.cached?.total ?? null,
      villages: Array.from(
        new Set(areaRows.map((r) => r.villageStr).filter((v): v is string => Boolean(v)))
      ),
      cells: Array.from(
        new Set(areaRows.map((r) => r.cellStr).filter((c): c is string => Boolean(c)))
      ),
      cooperatives: areaCoops,
    };
  });

  // Sort canonical 5 project areas first in workbook order, then any extra app-only cells
  const areaOrder = new Map(areaSources.map((a, idx) => [a.name, idx]));
  projectAreas.sort((a, b) => {
    const oa = areaOrder.get(a.name) ?? 999;
    const ob = areaOrder.get(b.name) ?? 999;
    if (oa !== ob) return oa - ob;
    return b.totalBeneficiaries - a.totalBeneficiaries;
  });

  // Build Cooperative Detail profiles combining DB cooperatives, raw savingsGroup, formula ranges, executives & meetings
  const rowBySourceRow = new Map(
    rows.filter((r) => r.sourceRow != null).map((r) => [r.sourceRow as number, r])
  );
  const userIdsByCoopId = new Map<string, Set<string>>();
  for (const u of coopUsers) {
    if (!u.cooperativeId) continue;
    const set = userIdsByCoopId.get(u.cooperativeId) ?? new Set<string>();
    set.add(String(u.id));
    userIdsByCoopId.set(u.cooperativeId, set);
  }

  const cooperatives: LiveCooperativeDetail[] = coops.map((coop) => {
    const src = coopSources.find(
      (cs) => cs.name.trim().toLowerCase() === coop.name.trim().toLowerCase()
    );
    const formulaExcelRows = src ? evaluateCooperativeFormulaRows(src.name) : [];
    const linkedUserIds = userIdsByCoopId.get(coop.id) ?? new Set<string>();

    const execs = execSources
      .filter((e) => e.cooperativeName.trim().toLowerCase() === coop.name.trim().toLowerCase())
      .sort((a, b) => a.sortOrder - b.sortOrder);

    const meets = meetingSources
      .filter((m) => m.cooperativeName.trim().toLowerCase() === coop.name.trim().toLowerCase())
      .sort((a, b) => a.meetingOrder - b.meetingOrder);

    const memberEntries: LiveCooperativeDetail["members"] = [];
    const seenBenIds = new Set<string>();

    // First include DB rows directly matching savingsGroup or linked user account
    for (const r of rows) {
      const uid = r.beneficiaryNumber.startsWith("COOP-")
        ? r.beneficiaryNumber.slice(5)
        : "";
      const userMatched = Boolean(uid && linkedUserIds.has(uid));
      const directSavingsMatched =
        Boolean(r.savingsGroup && rawStatedMatchesCooperative(r.savingsGroup, coop.name));
      if (userMatched || directSavingsMatched) {
        seenBenIds.add(r.id);
        memberEntries.push({
          id: r.id,
          beneficiaryNumber: r.beneficiaryNumber,
          fullName: r.fullName,
          gender: r.gender,
          cellStr: r.cellStr,
          villageStr: r.villageStr,
          executiveTeam: r.executiveTeam,
          sourceRow: r.sourceRow,
          status: r.status,
          matchSource: userMatched ? "USER_LINK" : "DB_SAVINGS_GROUP",
        });
      }
    }

    const dbLinkedMemberCount = Math.max(linkedUserIds.size, memberEntries.length);
    const rawStatedCoopCount = rows.filter((r) =>
      rawStatedMatchesCooperative(r.rawCooperativeName, coop.name)
    ).length;

    // Also include formula-range rows clearly labeled with matchSource="WORKBOOK_FORMULA" when not directly matched
    for (const exRow of formulaExcelRows) {
      const r = rowBySourceRow.get(exRow);
      if (r && !seenBenIds.has(r.id)) {
        seenBenIds.add(r.id);
        memberEntries.push({
          id: r.id,
          beneficiaryNumber: r.beneficiaryNumber,
          fullName: r.fullName,
          gender: r.gender,
          cellStr: r.cellStr,
          villageStr: r.villageStr,
          executiveTeam: r.executiveTeam,
          sourceRow: r.sourceRow,
          status: r.status,
          matchSource: "WORKBOOK_FORMULA",
        });
      }
    }

    return {
      id: coop.id,
      name: coop.name,
      code: coop.code ?? src?.code ?? null,
      cellName: coop.cellName,
      maxMembers: src?.cachedMemberCount ?? coop.maxMembers,
      leaderName: coop.leaderName ?? null,
      excelRow: src?.excelRow ?? null,
      membersFormula: src?.membersFormula ?? null,
      cachedMemberCount: src?.cachedMemberCount ?? null,
      formulaEvaluatedCount: formulaExcelRows.length,
      rawStatedCoopCount,
      dbLinkedMemberCount,
      effectiveMemberCount: Math.max(dbLinkedMemberCount, formulaExcelRows.length),
      executives: execs.map((e) => ({
        id: e.id,
        excelRow: e.excelRow,
        position: e.position,
        fullName: e.fullName,
        phone: e.phone,
        remark: e.remark,
      })),
      meetings: meets.map((m) => ({
        id: m.id,
        excelRow: m.excelRow,
        meetingOrder: m.meetingOrder,
        label: m.label,
        scheduleText: m.scheduleText,
      })),
      members: memberEntries,
    };
  });

  // Order canonical 7 cooperatives first, then pre-existing app cooperatives
  cooperatives.sort((a, b) => {
    if (a.excelRow != null && b.excelRow != null) return a.excelRow - b.excelRow;
    if (a.excelRow != null) return -1;
    if (b.excelRow != null) return 1;
    return a.name.localeCompare(b.name);
  });

  return {
    totalDbBeneficiaries: rows.length,
    workbookLinkedCount,
    maleCount,
    femaleCount,
    genderNotStatedCount,
    valid16DigitIdCount,
    missingOrInvalidIdCount,
    missingVillageCount,
    missingCellCount,
    missingPhoneCount,
    blankRawCoopCount,
    projectAreas,
    cooperatives,
    mismatches: reconciliation.mismatches ?? [],
    batchExecutedAt: batchMeta.executedAt ?? null,
    workbookFilename: batchMeta.workbookFilename ?? null,
  };
}

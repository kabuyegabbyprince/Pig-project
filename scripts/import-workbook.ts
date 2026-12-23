import fs from "fs";
import path from "path";

// Load .env manually when running via CLI without --env-file
const envPath = path.resolve(process.cwd(), ".env");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

async function main() {
  const { prisma } = await import("../src/lib/prisma");
  const { runFullWorkbookImport } = await import("../src/lib/workbook-importer");

  console.log("[Import] Running Pig Project Rwanda Full Workbook Import...");
  const report = await runFullWorkbookImport(prisma);

  console.log("\n=== WORKBOOK IMPORT COUNTS ===");
  console.log(JSON.stringify(report.counts, null, 2));

  console.log("\n=== PROJECT AREA VERIFICATION (DB vs CACHED) ===");
  for (const area of report.projectAreaSummaries) {
    console.log(
      `${area.name} (Row ${area.excelRow}): DB=${area.dbComputed.total} (M:${area.dbComputed.male}, F:${area.dbComputed.female}, Blank:${area.dbComputed.genderNotStated}, ValidID:${area.dbComputed.validIds}, MissingID:${area.dbComputed.missingOrInvalidIds}) | Cached=${area.cached.total} | Match=${area.matchesCached}`
    );
  }

  console.log("\n=== COOPERATIVE FORMULA vs RAW vs DB SUMMARY ===");
  for (const c of report.cooperativeFormulaSummaries) {
    console.log(
      `#${c.orderNumber} ${c.name} (${c.projectArea}): Cached=${c.cachedMemberCount}, Formula=${c.formulaEvaluatedCount}, RawStated=${c.rawStatedCoopCount}, DBDirect=${c.dbLinkedMemberCount}, Execs=${c.executivesCount}, Meetings=${c.meetingsCount}`
    );
  }

  console.log(`\n=== RECONCILIATION MISMATCHES / FLAGS (${report.mismatches.length}) ===`);
  for (const m of report.mismatches) {
    console.log(`- [${m.severity}] ${m.category} | ${m.subject}: ${m.description}`);
  }

  if (report.failedRows.length > 0) {
    console.error("\n=== FAILED ROWS ===");
    console.error(JSON.stringify(report.failedRows, null, 2));
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error("[Import] Fatal failure:", err);
  process.exit(1);
});

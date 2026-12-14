import bcrypt from "bcryptjs";
import { BeneficiaryStatus, PrismaClient, Role } from "@prisma/client";
import {
  PROJECT_ADMINISTRATIVE_LOCATION,
  PROJECT_AREA_SUMMARIES,
  PROJECT_BENEFICIARIES_DATASET,
  PROJECT_COOPERATIVES_DATASET,
} from "@/lib/rwanda-project-dataset";

export type SyncProjectDatasetResult = {
  cooperativesUpserted: number;
  usersUpserted: number;
  beneficiariesUpserted: number;
  settingsUpserted: number;
};

function isMissingColumnErr(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? "");
  return (
    msg.includes("42703") ||
    msg.includes("PGRST204") ||
    msg.includes("PGRST205") ||
    msg.includes("does not exist") ||
    msg.includes("Could not find the")
  );
}

export async function syncRwandaProjectDatasetToDb(
  client: PrismaClient,
  options?: { actorUserId?: string; defaultMemberPasswordHash?: string }
): Promise<SyncProjectDatasetResult> {
  // 1. Ensure Gasabo District & Rusororo Sector & 5 Project Cells + Villages exist
  const district = await client.district.upsert({
    where: { name: PROJECT_ADMINISTRATIVE_LOCATION.district },
    create: {
      id: PROJECT_ADMINISTRATIVE_LOCATION.districtCode,
      name: PROJECT_ADMINISTRATIVE_LOCATION.district,
      code: PROJECT_ADMINISTRATIVE_LOCATION.districtCode,
    },
    update: {
      code: PROJECT_ADMINISTRATIVE_LOCATION.districtCode,
    },
  });

  let sector = await client.sector.findFirst({
    where: {
      name: PROJECT_ADMINISTRATIVE_LOCATION.sector,
      districtId: district.id,
    },
  });
  if (!sector) {
    sector = await client.sector.create({
      data: {
        id: PROJECT_ADMINISTRATIVE_LOCATION.sectorCode,
        name: PROJECT_ADMINISTRATIVE_LOCATION.sector,
        code: PROJECT_ADMINISTRATIVE_LOCATION.sectorCode,
        districtId: district.id,
      },
    });
  }

  const cellMap = new Map<string, string>();
  for (const [cellName, cellCode] of Object.entries(
    PROJECT_ADMINISTRATIVE_LOCATION.cells
  )) {
    let cell = await client.cell.findFirst({
      where: { name: cellName, sectorId: sector.id },
    });
    if (!cell) {
      cell = await client.cell.create({
        data: {
          id: cellCode,
          name: cellName,
          code: cellCode,
          sectorId: sector.id,
        },
      });
    }
    cellMap.set(cellName, cell.id);
  }

  const villageMap = new Map<string, string>();
  const uniqueVillages = Array.from(
    new Set(
      PROJECT_BENEFICIARIES_DATASET.filter((b) => Boolean(b.village)).map(
        (b) => `${b.cell}::${b.village as string}`
      )
    )
  );
  for (const pair of uniqueVillages) {
    const [cellName, villageName] = pair.split("::");
    const cellId = cellMap.get(cellName);
    if (!cellId) continue;
    let village = await client.village.findFirst({
      where: { name: villageName, cellId },
    });
    if (!village) {
      village = await client.village.create({
        data: {
          name: villageName,
          cellId,
        },
      });
    }
    villageMap.set(pair, village.id);
  }

  // 2. Ensure coordinator user exists for Cooperative.createdById
  let coordinatorId = options?.actorUserId ?? "";
  let coordinatorName = "Cell Manager (Rusororo)";
  if (coordinatorId) {
    const actor = await client.user.findUnique({ where: { id: coordinatorId } });
    if (actor) {
      coordinatorName = actor.name;
    } else {
      coordinatorId = "";
    }
  }

  if (!coordinatorId) {
    let cellMgr = await client.user.findFirst({
      where: { email: "cell@pigproject.rw" },
    });
    if (!cellMgr) {
      const staffPassHash =
        options?.defaultMemberPasswordHash || (await bcrypt.hash("Cell2026!", 10));
      cellMgr = await client.user.create({
        data: {
          name: "Cell Manager (Rusororo)",
          email: "cell@pigproject.rw",
          password: staffPassHash,
          role: Role.CELL_MANAGER,
          districtName: PROJECT_ADMINISTRATIVE_LOCATION.district,
          sectorName: PROJECT_ADMINISTRATIVE_LOCATION.sector,
          cellName: "Mbandazi",
          isActive: true,
        },
      });
    }
    coordinatorId = String(cellMgr.id);
    coordinatorName = cellMgr.name;
  }

  // 3. Upsert the 7 Cooperatives
  const coopByName = new Map<string, { id: string; name: string; cellName: string }>();
  let cooperativesUpserted = 0;

  for (const coopSeed of PROJECT_COOPERATIVES_DATASET) {
    const existing = await client.cooperative.findFirst({
      where: { name: coopSeed.name },
    });

    if (!existing) {
      const created = await client.cooperative.create({
        data: {
          name: coopSeed.name,
          code: coopSeed.code,
          cellName: coopSeed.projectArea,
          maxMembers: coopSeed.maxMembers,
          createdById: coordinatorId,
          createdByName: coordinatorName,
          isActive: true,
        },
      });
      coopByName.set(coopSeed.name, created);
    } else {
      const updated = await client.cooperative.update({
        where: { id: existing.id },
        data: {
          code: existing.code || coopSeed.code,
          cellName: coopSeed.projectArea,
          maxMembers: Math.max(existing.maxMembers || 15, coopSeed.maxMembers),
          isActive: true,
        },
      });
      coopByName.set(coopSeed.name, updated);
    }
    cooperativesUpserted += 1;
  }

  // 4. Upsert the 100 Cooperative Member Users & Beneficiary records
  const memberPasswordHash =
    options?.defaultMemberPasswordHash || (await bcrypt.hash("PprMember2026!", 10));

  let usersUpserted = 0;
  let beneficiariesUpserted = 0;
  const coopPresidentMap = new Map<string, { id: string; name: string }>();

  for (const row of PROJECT_BENEFICIARIES_DATASET) {
    const coop = coopByName.get(row.cooperativeName);
    if (!coop) continue;

    const assignedRole =
      row.executiveRole === "President"
        ? Role.COOPERATIVE_LEADER
        : Role.COOPERATIVE_MEMBER;
    const memberEmail = `beneficiary.${String(row.sn).padStart(3, "0")}@pigproject.rw`;

    let existingUser = null;
    try {
      existingUser = await client.user.findFirst({
        where: {
          OR: [
            { email: memberEmail },
            ...(row.nationalId ? [{ nationalId: row.nationalId }] : []),
          ],
        },
      });
    } catch (err) {
      if (isMissingColumnErr(err)) {
        existingUser = await client.user.findFirst({
          where: { email: memberEmail },
        });
      } else {
        throw err;
      }
    }

    const baseUserData = {
      name: row.fullName,
      email: existingUser?.email ?? memberEmail,
      phone: row.phone,
      role: assignedRole,
      cooperativeId: coop.id,
      mustChangePassword: true,
      isActive: true,
      districtName: PROJECT_ADMINISTRATIVE_LOCATION.district,
      sectorName: PROJECT_ADMINISTRATIVE_LOCATION.sector,
      cellName: row.cell,
      villageName: row.village,
    };

    let savedUser;
    if (!existingUser) {
      try {
        savedUser = await client.user.create({
          data: {
            ...baseUserData,
            password: memberPasswordHash,
            nationalId: row.nationalId,
          },
        });
      } catch (err) {
        if (isMissingColumnErr(err)) {
          savedUser = await client.user.create({
            data: {
              ...baseUserData,
              password: memberPasswordHash,
            },
          });
        } else {
          throw err;
        }
      }
    } else {
      try {
        savedUser = await client.user.update({
          where: { id: String(existingUser.id) },
          data: {
            ...baseUserData,
            nationalId: row.nationalId ?? existingUser.nationalId,
          },
        });
      } catch (err) {
        if (isMissingColumnErr(err)) {
          savedUser = await client.user.update({
            where: { id: String(existingUser.id) },
            data: baseUserData,
          });
        } else {
          throw err;
        }
      }
    }

    const userIdStr = String(savedUser.id);
    usersUpserted += 1;

    if (row.executiveRole === "President") {
      coopPresidentMap.set(coop.id, { id: userIdStr, name: row.fullName });
    }

    const beneficiaryNumber = `COOP-${userIdStr}`;
    const cellId = cellMap.get(row.cell) ?? null;
    const villageId = row.village
      ? villageMap.get(`${row.cell}::${row.village}`) ?? null
      : null;

    const noteParts = [
      `S/N ${row.sn}`,
      `IHERENA: ${row.iherena}`,
      `Project Area: ${row.projectArea}`,
    ];
    if (row.executiveRole) {
      noteParts.push(`Executive: ${row.executiveRole}`);
    }
    const notesText = noteParts.join(" | ");

    const existingBen = await client.beneficiary.findFirst({
      where: {
        OR: [
          { beneficiaryNumber },
          ...(row.nationalId ? [{ nationalId: row.nationalId }] : []),
        ],
      },
    });

    if (!existingBen) {
      await client.beneficiary.create({
        data: {
          beneficiaryNumber,
          fullName: row.fullName,
          nationalId: row.nationalId,
          phone: row.phone,
          gender: row.gender,
          districtStr: PROJECT_ADMINISTRATIVE_LOCATION.district,
          sectorStr: PROJECT_ADMINISTRATIVE_LOCATION.sector,
          cellStr: row.cell,
          villageStr: row.village,
          districtId: district.id,
          sectorId: sector.id,
          cellId,
          villageId,
          savingsGroup: coop.name,
          status: BeneficiaryStatus.ACTIVE,
          registrationDate: new Date("2026-01-15T08:00:00.000Z"),
          createdById: coordinatorId,
          notes: notesText,
        },
      });
    } else {
      await client.beneficiary.update({
        where: { id: existingBen.id },
        data: {
          beneficiaryNumber,
          fullName: row.fullName,
          nationalId: row.nationalId ?? existingBen.nationalId,
          phone: row.phone ?? existingBen.phone,
          gender: row.gender ?? existingBen.gender,
          districtStr: PROJECT_ADMINISTRATIVE_LOCATION.district,
          sectorStr: PROJECT_ADMINISTRATIVE_LOCATION.sector,
          cellStr: row.cell,
          villageStr: row.village ?? existingBen.villageStr,
          districtId: district.id,
          sectorId: sector.id,
          cellId,
          villageId,
          savingsGroup: coop.name,
          notes: notesText,
          deletedAt: null,
        },
      });
    }

    beneficiariesUpserted += 1;
  }

  // 5. Update Cooperative leaders & store Meeting Schedules / Executive Committees in SystemSetting
  let settingsUpserted = 0;

  for (const coopSeed of PROJECT_COOPERATIVES_DATASET) {
    const coop = coopByName.get(coopSeed.name);
    if (!coop) continue;

    const president = coopPresidentMap.get(coop.id);
    if (president) {
      await client.cooperative.update({
        where: { id: coop.id },
        data: {
          leaderUserId: president.id,
          leaderName: president.name,
        },
      });
    }

    const profileKey = `coop_profile:${coop.id}`;
    const profileValue = JSON.stringify({
      code: coopSeed.code,
      name: coopSeed.name,
      projectArea: coopSeed.projectArea,
      district: coopSeed.district,
      sector: coopSeed.sector,
      cell: coopSeed.projectArea,
      memberCount: coopSeed.memberCount,
      meeting1: coopSeed.meeting1,
      meeting2: coopSeed.meeting2,
      executiveCommittee: coopSeed.executiveCommittee,
    });

    await client.systemSetting.upsert({
      where: { key: profileKey },
      create: {
        key: profileKey,
        value: profileValue,
        description: `Executive committee and meeting schedule for ${coopSeed.name}`,
      },
      update: {
        value: profileValue,
      },
    });
    settingsUpserted += 1;
  }

  await client.systemSetting.upsert({
    where: { key: "project_area_summary" },
    create: {
      key: "project_area_summary",
      value: JSON.stringify(PROJECT_AREA_SUMMARIES),
      description: "Project area beneficiary breakdown across Rusororo Sector, Gasabo District.",
    },
    update: {
      value: JSON.stringify(PROJECT_AREA_SUMMARIES),
    },
  });
  settingsUpserted += 1;

  return {
    cooperativesUpserted,
    usersUpserted,
    beneficiariesUpserted,
    settingsUpserted,
  };
}

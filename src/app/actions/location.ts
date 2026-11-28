"use server";

import fs from "fs";
import path from "path";
import zlib from "zlib";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { Role } from "@prisma/client";
import { getActiveUser } from "@/lib/active-user";

type LocationOption = { id: string; name: string; code: string | null };

type GeoUnit = {
  code: string;
  name: string;
  parentCode?: string;
};

const geoCache = new Map<string, GeoUnit[]>();

function loadRwandaGeoLevel(level: "districts" | "sectors" | "cells" | "villages"): GeoUnit[] {
  const cached = geoCache.get(level);
  if (cached) return cached;

  const filePath = path.join(
    process.cwd(),
    "node_modules",
    "rwanda-geo",
    "dist",
    "data",
    `${level}.json.gz`
  );
  const compressed = fs.readFileSync(filePath);
  const rawJson = zlib.gunzipSync(compressed).toString("utf8");
  const parsed = JSON.parse(rawJson) as GeoUnit[];
  geoCache.set(level, parsed);
  return parsed;
}

function toOptions<T extends { id: string; name: string; code: string | null }>(
  rows: T[]
): LocationOption[] {
  return rows.map(({ id, name, code }) => ({ id, name, code }));
}

async function requireAdmin() {
  const user = await getActiveUser([Role.SUPER_ADMIN]);
  if (!user) throw new Error("Unauthorized");
  return user;
}

export async function getDistricts(): Promise<LocationOption[]> {
  try {
    const fromDb = await prisma.district.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, code: true },
    });
    if (fromDb.length > 0) {
      return toOptions(fromDb);
    }
  } catch (err) {
    console.error("Error loading districts from database, falling back to rwanda-geo:", err);
  }

  try {
    const districts = loadRwandaGeoLevel("districts");
    return districts
      .map((d) => ({ id: d.code, name: d.name, code: d.code }))
      .sort((a, b) => a.name.localeCompare(b.name));
  } catch (err) {
    console.error("Failed to load districts from rwanda-geo:", err);
    return [];
  }
}

export async function getSectors(districtIdOrName: string): Promise<LocationOption[]> {
  if (!districtIdOrName) return [];
  const normalized = districtIdOrName.trim();
  try {
    const fromDb = await prisma.sector.findMany({
      where: {
        OR: [
          { districtId: normalized },
          { district: { code: normalized } },
          { district: { name: { equals: normalized, mode: "insensitive" } } },
        ],
      },
      orderBy: { name: "asc" },
      select: { id: true, name: true, code: true },
    });
    if (fromDb.length > 0) {
      return toOptions(fromDb);
    }
  } catch (err) {
    console.error("Error loading sectors from database, falling back to rwanda-geo:", err);
  }

  try {
    const allDistricts = loadRwandaGeoLevel("districts");
    const dMatch = allDistricts.find(
      (d) =>
        d.code.toLowerCase() === normalized.toLowerCase() ||
        d.name.toLowerCase() === normalized.toLowerCase()
    );
    const code = dMatch ? dMatch.code : normalized;
    const sectors = loadRwandaGeoLevel("sectors").filter((s) => s.parentCode === code);
    return sectors
      .map((s) => ({ id: s.code, name: s.name, code: s.code }))
      .sort((a, b) => a.name.localeCompare(b.name));
  } catch (err) {
    console.error("Failed to load sectors from rwanda-geo:", err);
    return [];
  }
}

export async function getCells(sectorIdOrName: string): Promise<LocationOption[]> {
  if (!sectorIdOrName) return [];
  const normalized = sectorIdOrName.trim();
  try {
    const fromDb = await prisma.cell.findMany({
      where: {
        OR: [
          { sectorId: normalized },
          { sector: { code: normalized } },
          { sector: { name: { equals: normalized, mode: "insensitive" } } },
        ],
      },
      orderBy: { name: "asc" },
      select: { id: true, name: true, code: true },
    });
    if (fromDb.length > 0) {
      return toOptions(fromDb);
    }
  } catch (err) {
    console.error("Error loading cells from database, falling back to rwanda-geo:", err);
  }

  try {
    const allSectors = loadRwandaGeoLevel("sectors");
    const sMatch = allSectors.find(
      (s) =>
        s.code.toLowerCase() === normalized.toLowerCase() ||
        s.name.toLowerCase() === normalized.toLowerCase()
    );
    const code = sMatch ? sMatch.code : normalized;
    const cells = loadRwandaGeoLevel("cells").filter((c) => c.parentCode === code);
    return cells
      .map((c) => ({ id: c.code, name: c.name, code: c.code }))
      .sort((a, b) => a.name.localeCompare(b.name));
  } catch (err) {
    console.error("Failed to load cells from rwanda-geo:", err);
    return [];
  }
}

export async function getVillages(cellIdOrName: string): Promise<LocationOption[]> {
  if (!cellIdOrName) return [];
  const normalized = cellIdOrName.trim();
  try {
    const fromDb = await prisma.village.findMany({
      where: {
        OR: [
          { cellId: normalized },
          { cell: { code: normalized } },
          { cell: { name: { equals: normalized, mode: "insensitive" } } },
        ],
      },
      orderBy: { name: "asc" },
      select: { id: true, name: true, code: true },
    });
    if (fromDb.length > 0) {
      return toOptions(fromDb);
    }
  } catch (err) {
    console.error("Error loading villages from database, falling back to rwanda-geo:", err);
  }

  try {
    const allCells = loadRwandaGeoLevel("cells");
    const cMatch = allCells.find(
      (c) =>
        c.code.toLowerCase() === normalized.toLowerCase() ||
        c.name.toLowerCase() === normalized.toLowerCase()
    );
    const code = cMatch ? cMatch.code : normalized;
    const villages = loadRwandaGeoLevel("villages").filter((v) => v.parentCode === code);
    return villages
      .map((v) => ({ id: v.code, name: v.name, code: v.code }))
      .sort((a, b) => a.name.localeCompare(b.name));
  } catch (err) {
    console.error("Failed to load villages from rwanda-geo:", err);
    return [];
  }
}

export async function createDistrict(formData: FormData) {
  const admin = await requireAdmin();
  const name = String(formData.get("name") || "").trim();
  const code = String(formData.get("code") || "").trim() || null;
  if (!name) throw new Error("District name is required");

  const created = await prisma.district.create({ data: { name, code } });
  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      role: admin.role,
      action: "CREATED",
      entity: "DISTRICT",
      entityId: created.id,
      newValue: { name: created.name, code: created.code },
    },
  });
  revalidatePath("/dashboard/admin/locations");
  revalidatePath("/dashboard/history");
}

export async function createSector(formData: FormData) {
  const admin = await requireAdmin();
  const districtId = String(formData.get("districtId") || "");
  const name = String(formData.get("name") || "").trim();
  const code = String(formData.get("code") || "").trim() || null;
  if (!districtId || !name) throw new Error("Sector name is required");

  const created = await prisma.sector.create({ data: { name, code, districtId } });
  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      role: admin.role,
      action: "CREATED",
      entity: "SECTOR",
      entityId: created.id,
      newValue: { name: created.name, code: created.code, districtId },
    },
  });
  revalidatePath("/dashboard/admin/locations");
  revalidatePath(`/dashboard/admin/locations/districts/${districtId}`);
  revalidatePath("/dashboard/history");
}

export async function createCell(formData: FormData) {
  const admin = await requireAdmin();
  const sectorId = String(formData.get("sectorId") || "");
  const name = String(formData.get("name") || "").trim();
  const code = String(formData.get("code") || "").trim() || null;
  if (!sectorId || !name) throw new Error("Cell name is required");

  const created = await prisma.cell.create({ data: { name, code, sectorId } });
  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      role: admin.role,
      action: "CREATED",
      entity: "CELL",
      entityId: created.id,
      newValue: { name: created.name, code: created.code, sectorId },
    },
  });
  revalidatePath("/dashboard/admin/locations");
  revalidatePath(`/dashboard/admin/locations/sectors/${sectorId}`);
  revalidatePath("/dashboard/history");
}

export async function createVillage(formData: FormData) {
  const admin = await requireAdmin();
  const cellId = String(formData.get("cellId") || "");
  const name = String(formData.get("name") || "").trim();
  const code = String(formData.get("code") || "").trim() || null;
  if (!cellId || !name) throw new Error("Village name is required");

  const created = await prisma.village.create({ data: { name, code, cellId } });
  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      role: admin.role,
      action: "CREATED",
      entity: "VILLAGE",
      entityId: created.id,
      newValue: { name: created.name, code: created.code, cellId },
    },
  });
  revalidatePath("/dashboard/admin/locations");
  revalidatePath(`/dashboard/admin/locations/cells/${cellId}`);
  revalidatePath("/dashboard/history");
}

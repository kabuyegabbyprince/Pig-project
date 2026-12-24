import type { GalleryItem } from "@prisma/client";
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { unlink } from "node:fs/promises";
import { join } from "node:path";
import { prisma } from "@/lib/prisma";
import { getSupabaseServerConfig } from "@/lib/supabase-env";

const GALLERY_BUCKET = "gallery";
export const STORY_FROM_GROUND_CATEGORY = "STORY_FROM_GROUND";
const EXCLUDED_CONTENT_HASHES = new Set(["4e8da5109aef7df8e77c7b2d8cc27787"]);

function getSupabaseStorageConfig() {
  return getSupabaseServerConfig();
}

function getBucketPublicUrl(supabaseUrl: string, objectPath: string): string {
  const cleanPath = objectPath.replace(/^\/+/, "");
  return `${supabaseUrl}/storage/v1/object/public/${GALLERY_BUCKET}/${cleanPath}`;
}

function extractBucketObjectPath(imageUrl: string): string | null {
  const marker = `/storage/v1/object/public/${GALLERY_BUCKET}/`;
  const idx = imageUrl.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(imageUrl.slice(idx + marker.length));
}

export function resolveGalleryImageUrl(imageUrl: string | null | undefined): string | null {
  if (!imageUrl) return null;
  const trimmed = imageUrl.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }

  if (trimmed.startsWith("/uploads/gallery/")) {
    const localPath = join(/*turbopackIgnore: true*/ process.cwd(), "public", trimmed);
    return existsSync(/*turbopackIgnore: true*/ localPath) ? trimmed : null;
  }

  if (trimmed.startsWith("/")) {
    const localPath = join(/*turbopackIgnore: true*/ process.cwd(), "public", trimmed);
    return existsSync(/*turbopackIgnore: true*/ localPath) ? trimmed : null;
  }

  const config = getSupabaseStorageConfig();
  if (!config) return null;

  const objectPath = trimmed.startsWith(`${GALLERY_BUCKET}/`)
    ? trimmed.slice(GALLERY_BUCKET.length + 1)
    : trimmed;

  return getBucketPublicUrl(config.url, objectPath);
}

export async function uploadToGalleryBucket(file: File): Promise<string> {
  const config = getSupabaseStorageConfig();
  if (!config) {
    throw new Error("Supabase Storage configuration is missing.");
  }

  const extension = file.name.includes(".")
    ? file.name.split(".").pop()?.toLowerCase() || "jpg"
    : "jpg";
  const fileName = `${randomUUID()}.${extension}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  const contentType = file.type || "image/jpeg";

  const upload = async () =>
    fetch(`${config.url}/storage/v1/object/${GALLERY_BUCKET}/${encodeURIComponent(fileName)}`, {
      method: "POST",
      headers: {
        apikey: config.key,
        Authorization: `Bearer ${config.key}`,
        "Content-Type": contentType,
        "x-upsert": "true",
      },
      body: buffer,
      signal: AbortSignal.timeout(15000),
    });

  let res = await upload();
  if (res.status === 404) {
    await fetch(`${config.url}/storage/v1/bucket`, {
      method: "POST",
      headers: {
        apikey: config.key,
        Authorization: `Bearer ${config.key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id: GALLERY_BUCKET, name: GALLERY_BUCKET, public: true }),
      signal: AbortSignal.timeout(10000),
    });
    res = await upload();
  }

  if (!res.ok) {
    const msg = await res.text().catch(() => res.statusText);
    throw new Error(`Failed to upload image to gallery bucket: ${msg}`);
  }

  return getBucketPublicUrl(config.url, fileName);
}

export async function deleteFromGalleryBucket(imageUrl: string | null | undefined): Promise<void> {
  if (!imageUrl) return;

  if (imageUrl.startsWith("/uploads/gallery/")) {
    const filePath = join(/*turbopackIgnore: true*/ process.cwd(), "public", imageUrl);
    if (existsSync(/*turbopackIgnore: true*/ filePath)) {
      await unlink(filePath);
    }
    return;
  }

  const objectPath = extractBucketObjectPath(imageUrl);
  if (!objectPath) return;

  const config = getSupabaseStorageConfig();
  if (!config) return;

  await fetch(`${config.url}/storage/v1/object/${GALLERY_BUCKET}/${encodeURIComponent(objectPath)}`, {
    method: "DELETE",
    headers: {
      apikey: config.key,
      Authorization: `Bearer ${config.key}`,
    },
    signal: AbortSignal.timeout(10000),
  }).catch(() => undefined);
}

function normalizeImageUrlKey(url: string): string {
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed);
    return `${parsed.origin}${decodeURIComponent(parsed.pathname)}`.toLowerCase();
  } catch {
    return decodeURIComponent(trimmed).toLowerCase();
  }
}

export async function getPublishedGalleryItems(limit?: number): Promise<GalleryItem[]> {
  const dbItems = await prisma.galleryItem
    .findMany({
      where: { isPublished: true },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    })
    .catch(() => [] as GalleryItem[]);

  const resolvedDbItems: GalleryItem[] = [];
  const seenUrls = new Set<string>();

  for (const item of dbItems) {
    if (item.category === STORY_FROM_GROUND_CATEGORY) continue;
    const resolvedUrl = resolveGalleryImageUrl(item.imageUrl);
    if (!resolvedUrl) continue;

    const urlKey = normalizeImageUrlKey(resolvedUrl);
    if (seenUrls.has(urlKey)) continue;
    seenUrls.add(urlKey);

    resolvedDbItems.push({ ...item, imageUrl: resolvedUrl });
  }

  return typeof limit === "number" ? resolvedDbItems.slice(0, limit) : resolvedDbItems;
}

export async function getPublishedGroundStories(limit?: number): Promise<GalleryItem[]> {
  const dbStories = await prisma.galleryItem
    .findMany({
      where: {
        isPublished: true,
        category: STORY_FROM_GROUND_CATEGORY,
      },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    })
    .catch(() => [] as GalleryItem[]);

  const resolved: GalleryItem[] = [];
  const seenUrls = new Set<string>();

  for (const item of dbStories) {
    const resolvedUrl = resolveGalleryImageUrl(item.imageUrl);
    if (!resolvedUrl) continue;

    const urlKey = normalizeImageUrlKey(resolvedUrl);
    if (seenUrls.has(urlKey)) continue;
    seenUrls.add(urlKey);

    resolved.push({
      ...item,
      imageUrl: resolvedUrl,
      description: item.description?.trim() ? item.description.trim() : "it works",
    });
  }

  return typeof limit === "number" ? resolved.slice(0, limit) : resolved;
}

export type StorageFieldPhoto = {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string;
  category: string | null;
  location: string | null;
};

type SupabaseStorageObject = {
  name?: string;
  id?: string | null;
  metadata?: {
    eTag?: string;
    mimetype?: string;
  } | null;
};

function cleanEtag(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const cleaned = raw.replace(/^"+|"+$/g, "").trim().toLowerCase();
  return cleaned || null;
}

function isFieldPhotographFile(dirPrefix: string, fileName: string): boolean {
  if (!/\.(jpg|jpeg|png|webp)$/i.test(fileName)) return false;
  // Exclude chat UI screenshots (image_<hash>.png), brand logos, and removed unrelated photo
  if (dirPrefix === "/assets/aistudio") {
    if (/^image_[0-9a-f]+\.png$/i.test(fileName)) return false;
    if (/^pplog/i.test(fileName)) return false;
    if (/^LYNARTSTUDIO\._8_a86930a1/i.test(fileName)) return false;
  }
  if (/^(icon|apple-icon|apple-touch-icon|pplog|pig-project-rwanda-logo)/i.test(fileName)) {
    return false;
  }
  return true;
}

function getLocalImageMetadata(fileName: string): {
  title: string;
  category: string;
  location: string;
} {
  const stem = fileName.replace(/\.[^.]+$/, "");
  if (/^LYNARTSTUDIO/i.test(stem)) {
    return {
      title: "Cooperative Community & Field Gathering",
      category: "Community",
      location: "Rusororo Sector · Gasabo District",
    };
  }
  if (/^DONE/i.test(stem) || /^pig-hero-real/i.test(stem)) {
    return {
      title: "Starter Pigs & Cooperative Livestock Care",
      category: "Livestock",
      location: "Gasabo District",
    };
  }
  return {
    title:
      stem
        .replace(/[_-]+/g, " ")
        .replace(/\s+/g, " ")
        .trim() || "Field documentation",
    category: "Field Photography",
    location: "Gasabo District",
  };
}

export async function getStorageFieldPhotos(limit = 120): Promise<StorageFieldPhoto[]> {
  const { createHash } = await import("node:crypto");
  const { readdir, readFile } = await import("node:fs/promises");

  const results: StorageFieldPhoto[] = [];
  const seenUrlKeys = new Set<string>();
  const seenContentHashes = new Set<string>();

  // 1. Include published DB gallery items first (authoritative metadata)
  const publishedItems = await getPublishedGalleryItems().catch(() => [] as GalleryItem[]);
  for (const item of publishedItems) {
    const key = normalizeImageUrlKey(item.imageUrl);
    if (seenUrlKeys.has(key)) continue;
    seenUrlKeys.add(key);
    results.push({
      id: item.id,
      title: item.title,
      description: item.description ?? null,
      imageUrl: item.imageUrl,
      category: item.category ?? null,
      location: item.location ?? null,
    });
  }

  // 2. Fetch unique objects from Supabase Storage "gallery" bucket, deduplicated by eTag
  const config = getSupabaseStorageConfig();
  if (config) {
    try {
      const res = await fetch(`${config.url}/storage/v1/object/list/${GALLERY_BUCKET}`, {
        method: "POST",
        headers: {
          apikey: config.key,
          Authorization: `Bearer ${config.key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prefix: "", limit: 100 }),
        signal: AbortSignal.timeout(8000),
      });

      if (res.ok) {
        const objects = (await res.json()) as SupabaseStorageObject[];
        const etagByObjectName = new Map<string, string>();
        for (const obj of objects) {
          if (!obj.name) continue;
          const etag = cleanEtag(obj.metadata?.eTag);
          if (etag) etagByObjectName.set(obj.name, etag);
        }

        for (const existing of results) {
          const objPath = extractBucketObjectPath(existing.imageUrl);
          if (objPath && etagByObjectName.has(objPath)) {
            seenContentHashes.add(etagByObjectName.get(objPath)!);
          }
        }

        for (const obj of objects) {
          const name = obj.name?.trim();
          if (!name || name.endsWith("/")) continue;
          if (obj.metadata?.mimetype && !obj.metadata.mimetype.startsWith("image/")) continue;

          const etag = cleanEtag(obj.metadata?.eTag);
          if (etag && (EXCLUDED_CONTENT_HASHES.has(etag) || seenContentHashes.has(etag))) continue;

          const publicUrl = getBucketPublicUrl(config.url, name);
          const urlKey = normalizeImageUrlKey(publicUrl);
          if (seenUrlKeys.has(urlKey)) {
            if (etag) seenContentHashes.add(etag);
            continue;
          }

          seenUrlKeys.add(urlKey);
          if (etag) seenContentHashes.add(etag);

          results.push({
            id: `storage-${obj.id || name}`,
            title: "Field operations in Rwanda",
            description: null,
            imageUrl: publicUrl,
            category: "Field Storage",
            location: "Rwanda",
          });
        }
      }
    } catch {
      // Continue cleanly to local fallback if storage listing fails
    }
  }

  // 3. Scan /public/assets/aistudio, /public/images, and /public/pig-hero-real.jpg, deduplicated by MD5 content hash
  const localDirs: Array<{ dir: string; prefix: string; specificFiles?: string[] }> = [
    { dir: join(process.cwd(), "public", "assets", "aistudio"), prefix: "/assets/aistudio" },
    { dir: join(process.cwd(), "public", "images"), prefix: "/images" },
    { dir: join(process.cwd(), "public"), prefix: "", specificFiles: ["pig-hero-real.jpg"] },
  ];

  for (const entry of localDirs) {
    if (!existsSync(/*turbopackIgnore: true*/ entry.dir)) continue;
    try {
      const files =
        entry.specificFiles ?? (await readdir(/*turbopackIgnore: true*/ entry.dir)).sort();
      for (const fileName of files) {
        if (!isFieldPhotographFile(entry.prefix, fileName)) continue;
        const fullPath = join(/*turbopackIgnore: true*/ entry.dir, fileName);
        if (!existsSync(/*turbopackIgnore: true*/ fullPath)) continue;

        const fileBuffer = await readFile(/*turbopackIgnore: true*/ fullPath).catch(() => null);
        if (!fileBuffer || fileBuffer.length === 0) continue;

        const md5 = createHash("md5").update(fileBuffer).digest("hex").toLowerCase();
        if (EXCLUDED_CONTENT_HASHES.has(md5) || seenContentHashes.has(md5)) continue;

        const publicPath = `${entry.prefix}/${fileName}`;
        const urlKey = normalizeImageUrlKey(publicPath);
        if (seenUrlKeys.has(urlKey)) {
          seenContentHashes.add(md5);
          continue;
        }

        seenUrlKeys.add(urlKey);
        seenContentHashes.add(md5);

        const meta = getLocalImageMetadata(fileName);
        results.push({
          id: `local-${md5.slice(0, 12)}`,
          title: meta.title,
          description: null,
          imageUrl: publicPath,
          category: meta.category,
          location: meta.location,
        });
      }
    } catch {
      // Ignore unreadable local folder
    }
  }

  return results.slice(0, limit);
}

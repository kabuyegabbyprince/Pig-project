import { randomUUID } from "node:crypto";
import { APP_CONFIG } from "@/lib/config";
import { getSupabaseServerConfig } from "@/lib/supabase-env";

const PRODUCT_IMAGE_BUCKET = APP_CONFIG.productImageBucket;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

function getSupabaseStorageConfig() {
  return getSupabaseServerConfig();
}

export function getProductImagePublicUrl(supabaseUrl: string, objectPath: string): string {
  const cleanPath = objectPath.replace(/^\/+/, "");
  return `${supabaseUrl}/storage/v1/object/public/${PRODUCT_IMAGE_BUCKET}/${cleanPath}`;
}

export async function uploadToProductImageBucket(file: File): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type) && !file.type.startsWith("image/")) {
    throw new Error("Only JPG, PNG, WebP, GIF, or AVIF product images are allowed.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Product image must be 5 MB or smaller.");
  }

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
    fetch(
      `${config.url}/storage/v1/object/${PRODUCT_IMAGE_BUCKET}/${encodeURIComponent(fileName)}`,
      {
        method: "POST",
        headers: {
          apikey: config.key,
          Authorization: `Bearer ${config.key}`,
          "Content-Type": contentType,
          "x-upsert": "true",
        },
        body: buffer,
        signal: AbortSignal.timeout(15000),
      }
    );

  let res = await upload();
  if (res.status === 404) {
    await fetch(`${config.url}/storage/v1/bucket`, {
      method: "POST",
      headers: {
        apikey: config.key,
        Authorization: `Bearer ${config.key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: PRODUCT_IMAGE_BUCKET,
        name: PRODUCT_IMAGE_BUCKET,
        public: true,
      }),
      signal: AbortSignal.timeout(10000),
    });
    res = await upload();
  }

  if (!res.ok) {
    const msg = await res.text().catch(() => res.statusText);
    throw new Error(`Failed to upload image to product-image bucket: ${msg}`);
  }

  return getProductImagePublicUrl(config.url, fileName);
}

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

/**
 * Validates and uploads a base64 screenshot data URL (from checkout payment proof)
 * to Supabase Storage under `payment-proofs/<uuid>.<ext>`.
 * If Supabase Storage is not configured or unreachable, returns the validated data URL
 * so checkout still succeeds.
 */
export async function resolvePaymentProofImage(rawInput: string | null | undefined): Promise<string | null> {
  const value = rawInput?.trim();
  if (!value) return null;

  // Already a hosted HTTP(S) or relative image URL
  if (/^https?:\/\/.+/i.test(value) || value.startsWith("/")) {
    return value;
  }

  const match = value.match(/^data:(image\/(?:jpeg|jpg|png|webp|gif|avif));base64,([A-Za-z0-9+/=]+)$/i);
  if (!match) {
    throw new Error("Payment screenshot must be a valid JPG, PNG, WebP, GIF, or AVIF image.");
  }

  const contentType = match[1].toLowerCase() === "image/jpg" ? "image/jpeg" : match[1].toLowerCase();
  const base64Body = match[2];
  const buffer = Buffer.from(base64Body, "base64");

  if (buffer.byteLength > 5 * 1024 * 1024) {
    throw new Error("Payment screenshot image must be 5 MB or smaller.");
  }

  const config = getSupabaseStorageConfig();
  if (!config) {
    return value;
  }

  const ext = MIME_TO_EXT[contentType] || "jpg";
  const objectPath = `payment-proofs/${randomUUID()}.${ext}`;

  try {
    const upload = async () =>
      fetch(
        `${config.url}/storage/v1/object/${PRODUCT_IMAGE_BUCKET}/${objectPath}`,
        {
          method: "POST",
          headers: {
            apikey: config.key,
            Authorization: `Bearer ${config.key}`,
            "Content-Type": contentType,
            "x-upsert": "true",
          },
          body: buffer,
          signal: AbortSignal.timeout(15000),
        }
      );

    let res = await upload();
    if (res.status === 404) {
      await fetch(`${config.url}/storage/v1/bucket`, {
        method: "POST",
        headers: {
          apikey: config.key,
          Authorization: `Bearer ${config.key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: PRODUCT_IMAGE_BUCKET,
          name: PRODUCT_IMAGE_BUCKET,
          public: true,
        }),
        signal: AbortSignal.timeout(10000),
      });
      res = await upload();
    }

    if (res.ok) {
      return getProductImagePublicUrl(config.url, objectPath);
    }
  } catch {
    // Fall back to validated base64 image string if storage upload fails
  }

  return value;
}

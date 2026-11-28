"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { getActiveUser } from "@/lib/active-user";
import { getCachedSession } from "@/lib/session";
import { deleteFromGalleryBucket, uploadToGalleryBucket } from "@/lib/gallery";
import { existsSync } from "node:fs";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { join } from "node:path";

const fileIsAllowed = (file: File | null) => {
  if (!file || file.size === 0) return true;
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  return allowedTypes.includes(file.type) && file.size <= 5 * 1024 * 1024;
};

const deleteLocalGalleryImage = async (imageUrl: string | null | undefined) => {
  if (!imageUrl || !imageUrl.startsWith("/uploads/gallery/")) return;
  const filePath = join(process.cwd(), "public", imageUrl);
  if (existsSync(filePath)) {
    await unlink(filePath).catch(() => undefined);
  }
};

const saveGalleryImage = async (file: File | null, existingImageUrl?: string | null) => {
  if (!file || file.size === 0) {
    return existingImageUrl ?? null;
  }

  if (!fileIsAllowed(file)) {
    throw new Error("Only JPG, PNG, and WebP images up to 5 MB are allowed.");
  }

  let publicUrl: string;
  try {
    publicUrl = await uploadToGalleryBucket(file);
  } catch {
    const uploadDir = join(process.cwd(), "public", "uploads", "gallery");
    await mkdir(uploadDir, { recursive: true });
    const extension = file.name.includes(".")
      ? file.name.split(".").pop()?.toLowerCase() || "jpg"
      : "jpg";
    const fileName = `${randomUUID()}.${extension}`;
    const filePath = join(uploadDir, fileName);
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(filePath, buffer);
    publicUrl = `/uploads/gallery/${fileName}`;
  }

  if (existingImageUrl && existingImageUrl !== publicUrl) {
    await deleteFromGalleryBucket(existingImageUrl).catch(() => undefined);
    await deleteLocalGalleryImage(existingImageUrl);
  }

  return publicUrl;
};

const ensureAdminOnly = async () => {
  const session = await getCachedSession();
  if (!session?.user?.id) {
    redirect("/login");
  }
  const user = await getActiveUser([Role.SUPER_ADMIN]);
  if (!user) {
    redirect("/dashboard");
  }
  return user;
};

export async function createGalleryItem(formData: FormData) {
  const user = await ensureAdminOnly();

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim();
  const photographer = String(formData.get("photographer") ?? "").trim();
  const displayOrder = Number(formData.get("displayOrder") ?? 0);
  const photoDateValue = String(formData.get("photoDate") ?? "");
  const photo = formData.get("image") as File | null;

  if (!title) throw new Error("Title is required.");
  if (!photo || photo.size === 0) throw new Error("A gallery image is required.");

  const imageUrl = await saveGalleryImage(photo);
  if (!imageUrl) {
    throw new Error("The gallery image could not be saved.");
  }

  const item = await prisma.galleryItem.create({
    data: {
      title,
      description: description || null,
      imageUrl,
      category: category || "Other",
      location: location || null,
      photographer: photographer || null,
      photoDate: photoDateValue ? new Date(photoDateValue) : null,
      displayOrder: Number.isFinite(displayOrder) ? displayOrder : 0,
      isPublished: formData.get("isPublished") === "on" || formData.get("isPublished") === "true",
    },
  });

  await prisma.auditLog
    .create({
      data: {
        action: "CREATED",
        entity: "GALLERY_ITEM",
        entityId: item.id,
        role: user.role,
        user: { connect: { id: user.id } },
        newValue: { title: item.title, imageUrl: item.imageUrl, category: item.category },
      },
    })
    .catch((err) => console.error("Gallery audit log error:", err));

  revalidatePath("/");
  revalidatePath("/gallery");
  revalidatePath("/dashboard/gallery");
  revalidatePath("/dashboard/history");
  redirect("/dashboard/gallery");
}

export async function updateGalleryItem(id: string, formData: FormData) {
  const user = await ensureAdminOnly();
  const existing = await prisma.galleryItem.findUnique({ where: { id } });
  if (!existing) throw new Error("Gallery item not found.");

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim();
  const photographer = String(formData.get("photographer") ?? "").trim();
  const displayOrder = Number(formData.get("displayOrder") ?? existing.displayOrder);
  const photoDateValue = String(formData.get("photoDate") ?? "");
  const photo = formData.get("image") as File | null;

  if (!title) throw new Error("Title is required.");

  const imageUrl = (await saveGalleryImage(photo, existing.imageUrl)) ?? existing.imageUrl;
  if (!imageUrl) {
    throw new Error("The gallery image could not be saved.");
  }

  const updated = await prisma.galleryItem.update({
    where: { id },
    data: {
      title,
      description: description || null,
      imageUrl,
      category: category || "Other",
      location: location || null,
      photographer: photographer || null,
      photoDate: photoDateValue ? new Date(photoDateValue) : null,
      displayOrder: Number.isFinite(displayOrder) ? displayOrder : existing.displayOrder,
      isPublished: formData.get("isPublished") === "on" || formData.get("isPublished") === "true",
    },
  });

  await prisma.auditLog
    .create({
      data: {
        action: "UPDATED",
        entity: "GALLERY_ITEM",
        entityId: updated.id,
        role: user.role,
        user: { connect: { id: user.id } },
        previousValue: {
          title: existing.title,
          imageUrl: existing.imageUrl,
          category: existing.category,
          isPublished: existing.isPublished,
        },
        newValue: { title: updated.title, imageUrl: updated.imageUrl, category: updated.category },
      },
    })
    .catch((err) => console.error("Gallery audit log error:", err));

  revalidatePath("/");
  revalidatePath("/gallery");
  revalidatePath("/dashboard/gallery");
  revalidatePath("/dashboard/history");
  redirect("/dashboard/gallery");
}

export async function deleteGalleryItem(id: string) {
  const user = await ensureAdminOnly();
  const item = await prisma.galleryItem.findUnique({ where: { id } });
  if (!item) {
    redirect("/dashboard/gallery");
  }

  await deleteFromGalleryBucket(item.imageUrl).catch(() => undefined);
  await deleteLocalGalleryImage(item.imageUrl);

  await prisma.galleryItem.delete({ where: { id } });
  await prisma.auditLog
    .create({
      data: {
        action: "DELETED",
        entity: "GALLERY_ITEM",
        entityId: id,
        role: user.role,
        user: { connect: { id: user.id } },
        previousValue: { title: item.title, imageUrl: item.imageUrl, category: item.category },
        newValue: { title: item.title, deleted: true },
      },
    })
    .catch((err) => console.error("Gallery audit log error:", err));

  revalidatePath("/");
  revalidatePath("/gallery");
  revalidatePath("/dashboard/gallery");
  revalidatePath("/dashboard/history");
  redirect("/dashboard/gallery");
}

export async function toggleGalleryItemPublished(id: string) {
  const user = await ensureAdminOnly();
  const item = await prisma.galleryItem.findUnique({ where: { id } });
  if (!item) return;

  const updated = await prisma.galleryItem.update({
    where: { id },
    data: { isPublished: !item.isPublished },
  });

  await prisma.auditLog
    .create({
      data: {
        action: updated.isPublished ? "PUBLISHED" : "UNPUBLISHED",
        entity: "GALLERY_ITEM",
        entityId: item.id,
        role: user.role,
        user: { connect: { id: user.id } },
        previousValue: { title: item.title, isPublished: item.isPublished },
        newValue: { title: item.title, isPublished: updated.isPublished },
      },
    })
    .catch((err) => console.error("Gallery audit log error:", err));

  revalidatePath("/");
  revalidatePath("/gallery");
  revalidatePath("/dashboard/gallery");
  revalidatePath("/dashboard/history");
}

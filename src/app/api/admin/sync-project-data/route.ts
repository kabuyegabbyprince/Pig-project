import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { Role } from "@prisma/client";
import { getActiveUser } from "@/lib/active-user";
import { prisma } from "@/lib/prisma";
import { syncRwandaProjectDatasetToDb } from "@/lib/backend-project-sync";

export const dynamic = "force-dynamic";

export async function POST() {
  const actor = await getActiveUser([Role.SUPER_ADMIN]);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await syncRwandaProjectDatasetToDb(prisma, {
      actorUserId: actor.id,
    });

    await prisma.auditLog
      .create({
        data: {
          userId: actor.id,
          role: actor.role,
          action: "SYNCED",
          entity: "PROJECT_DATASET",
          entityId: "rusororo-cohort-1",
          newValue: result,
        },
      })
      .catch(() => null);

    revalidatePath("/");
    revalidatePath("/dashboard/admin/beneficiaries");
    revalidatePath("/dashboard/field/beneficiaries");
    revalidatePath("/dashboard/field/cooperative");

    return NextResponse.json({ success: true, result });
  } catch (error) {
    console.error("Project dataset sync error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to sync project dataset.",
      },
      { status: 500 }
    );
  }
}

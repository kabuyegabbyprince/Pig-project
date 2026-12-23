import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { Role } from "@prisma/client";
import { getActiveUser } from "@/lib/active-user";
import { prisma } from "@/lib/prisma";
import { runFullWorkbookImport } from "@/lib/workbook-importer";

export const dynamic = "force-dynamic";

export async function POST() {
  const actor = await getActiveUser([Role.SUPER_ADMIN]);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await runFullWorkbookImport(prisma, {
      actorUserId: actor.id,
    });

    revalidatePath("/");
    revalidatePath("/dashboard/admin");
    revalidatePath("/dashboard/admin/beneficiaries");
    revalidatePath("/dashboard/admin/locations");
    revalidatePath("/dashboard/admin/reports");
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

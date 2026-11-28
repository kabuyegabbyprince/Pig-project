"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { getActiveUser } from "@/lib/active-user";

export async function createFieldVisit(formData: FormData) {
  const user = await getActiveUser([Role.SUPER_ADMIN, Role.PROJECT_MANAGER, Role.CELL_MANAGER, Role.COOPERATIVE_LEADER]);
  if (!user) throw new Error("Unauthorized");

  const beneficiaryId = formData.get("beneficiaryId") as string;
  const pigId = formData.get("pigId") as string;
  const purpose = formData.get("purpose") as string;
  const observations = formData.get("observations") as string;
  const pigCondition = formData.get("pigCondition") as string;
  const beneficiaryCondition = formData.get("beneficiaryCondition") as string;
  const actionsTaken = formData.get("actionsTaken") as string;
  const recommendations = formData.get("recommendations") as string;
  const nextVisitDateRaw = formData.get("nextVisitDate") as string;

  const visit = await prisma.fieldVisit.create({
    data: {
      beneficiaryId,
      pigId: pigId || null,
      fieldOfficerId: user.id,
      date: new Date(),
      purpose,
      observations,
      pigCondition,
      beneficiaryCondition,
      actionsTaken,
      recommendations,
      nextVisitDate: nextVisitDateRaw ? new Date(nextVisitDateRaw) : null,
    }
  });

  await prisma.auditLog.create({
    data: {
      userId: user.id,
      role: user.role,
      action: "CREATED",
      entity: "FIELD_VISIT",
      entityId: visit.id,
      newValue: {
        beneficiaryId,
        pigId: pigId || null,
        purpose,
        pigCondition,
      },
    },
  });

  revalidatePath("/dashboard/admin/visits");
  revalidatePath("/dashboard/history");
  redirect("/dashboard/admin/visits");
}

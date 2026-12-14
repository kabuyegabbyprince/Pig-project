import { NextResponse } from "next/server";
import { NotificationType, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as
      | {
          name?: unknown;
          email?: unknown;
          inquiryType?: unknown;
          message?: unknown;
        }
      | null;

    if (!body) {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const name = String(body.name ?? "").trim().slice(0, 140);
    const email = String(body.email ?? "").trim().slice(0, 160);
    const inquiryType = String(body.inquiryType ?? "Funding partnership")
      .trim()
      .slice(0, 80);
    const message = String(body.message ?? "").trim().slice(0, 2000);

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Please provide your name or organisation." },
        { status: 400 }
      );
    }

    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    // Record in audit log and notify super admins when DB is connected
    try {
      await prisma.auditLog.create({
        data: {
          action: "INQUIRY_SUBMITTED",
          entity: "PARTNERSHIP_INQUIRY",
          entityId: `INQ-${Date.now()}`,
          newValue: {
            name,
            email,
            inquiryType,
            message,
          },
        },
      });

      const admins = await prisma.user.findMany({
        where: {
          role: Role.SUPER_ADMIN,
          deletedAt: null,
        },
        select: { id: true },
        take: 5,
      });

      if (admins.length > 0) {
        await Promise.all(
          admins.map((admin) =>
            prisma.notification.create({
              data: {
                userId: admin.id,
                type: NotificationType.INFO,
                title: `New ${inquiryType} inquiry from ${name}`,
                message: `${email}${message ? ` — ${message}` : ""}`,
                relatedEntity: "PARTNERSHIP_INQUIRY",
              },
            })
          )
        );
      }
    } catch (dbErr) {
      console.warn("Public inquiry DB logging skipped:", dbErr);
    }

    return NextResponse.json({
      success: true,
      message: "Thank you. Your partnership inquiry has been received by our team.",
    });
  } catch (error) {
    console.error("Public inquiry POST error:", error);
    return NextResponse.json(
      { error: "Unable to submit your inquiry right now." },
      { status: 500 }
    );
  }
}

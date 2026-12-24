import { NextResponse } from "next/server";
import { NotificationType, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as
      | { email?: unknown }
      | null;

    if (!body) {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const email = String(body.email ?? "").trim().toLowerCase().slice(0, 160);

    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    try {
      await prisma.auditLog.create({
        data: {
          action: "NEWSLETTER_SUBSCRIBED",
          entity: "NEWSLETTER_SUBSCRIPTION",
          entityId: `NEWS-${Date.now()}`,
          newValue: { email },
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
                title: "New newsletter subscriber",
                message: email,
                relatedEntity: "NEWSLETTER_SUBSCRIPTION",
              },
            })
          )
        );
      }
    } catch (dbErr) {
      console.warn("Newsletter DB logging skipped:", dbErr);
    }

    return NextResponse.json({
      success: true,
      message: "Thank you for subscribing to our newsletter.",
    });
  } catch (error) {
    console.error("Newsletter POST error:", error);
    return NextResponse.json(
      { error: "Unable to subscribe right now. Please try again." },
      { status: 500 }
    );
  }
}

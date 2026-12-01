import { prisma } from "@/lib/prisma";
import { handleCorsPreflight, jsonWithCors } from "@/lib/cors";
import {
  ECOMMERCE_PAYMENT_CODE_KEY,
  ECOMMERCE_PAYMENT_LABEL_KEY,
} from "@/lib/constants/ecommerce";

export const dynamic = "force-dynamic";

export async function OPTIONS() {
  return handleCorsPreflight();
}

export async function GET() {
  try {
    const rows = await prisma.systemSetting.findMany({
      where: {
        key: { in: [ECOMMERCE_PAYMENT_CODE_KEY, ECOMMERCE_PAYMENT_LABEL_KEY] },
      },
      select: { key: true, value: true },
    });

    const map = new Map(rows.map((r) => [r.key, r.value]));
    return jsonWithCors({
      success: true,
      paymentCode: map.get(ECOMMERCE_PAYMENT_CODE_KEY)?.trim() || "",
      paymentLabel:
        map.get(ECOMMERCE_PAYMENT_LABEL_KEY)?.trim() ||
        "Gebyian Network — Pig Project Rwanda",
    });
  } catch (err) {
    console.error("E-Commerce payment-config GET error:", err);
    return jsonWithCors({
      success: true,
      paymentCode: "",
      paymentLabel: "Gebyian Network — Pig Project Rwanda",
    });
  }
}

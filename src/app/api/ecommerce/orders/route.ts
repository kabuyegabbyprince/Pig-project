import { NextRequest } from "next/server";
import { NotificationType, OrderStatus, PigStatus, Prisma, Role } from "@prisma/client";
import { prisma, isSupabaseTableMissingError } from "@/lib/prisma";
import { checkPigVetClearance } from "@/lib/vet-clearance";
import { getEffectiveProductPrice } from "@/lib/ecommerce-pricing";
import { handleCorsPreflight, jsonWithCors } from "@/lib/cors";
import { ECOMMERCE_PAYMENT_CODE_KEY } from "@/lib/constants/ecommerce";
import {
  resolvePaymentProofImage,
  uploadToProductImageBucket,
} from "@/lib/product-images";

export const dynamic = "force-dynamic";

export async function OPTIONS() {
  return handleCorsPreflight();
}

function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  const rand = Math.random().toString(36).slice(2, 4).toUpperCase();
  return `ORD-${year}-${suffix}${rand}`;
}

function isMissingOrderProofColumnError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? "");
  return /payment_code|payment_proof_message|payment_proof_image/i.test(msg);
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const orderNumber = searchParams.get("orderNumber")?.trim().toUpperCase();
    const contact = searchParams.get("contact")?.trim();

    if (!orderNumber) {
      return jsonWithCors(
        { error: "Provide an orderNumber query parameter to track an order." },
        { status: 400 }
      );
    }

    let order: {
      orderNumber: string;
      status: OrderStatus;
      customerName: string;
      customerEmail: string | null;
      customerPhone: string | null;
      subtotalAmount: Prisma.Decimal;
      discountTotal: Prisma.Decimal;
      totalAmount: Prisma.Decimal;
      paymentMethod: string | null;
      paymentReference: string | null;
      paymentCode?: string | null;
      paymentProofMessage?: string | null;
      paymentProofImage?: string | null;
      shippingAddress: string | null;
      notes: string | null;
      createdAt: Date;
      updatedAt: Date;
      items: Array<{
        quantity: number;
        originalPrice: Prisma.Decimal | null;
        discountAmount: Prisma.Decimal;
        price: Prisma.Decimal;
        product: {
          name: string;
          category: string | null;
          storeSection: string;
          sourcePigTag: string | null;
        } | null;
      }>;
    } | null = null;

    try {
      order = await prisma.storeOrder.findUnique({
        where: { orderNumber },
        include: {
          items: {
            include: {
              product: {
                select: { name: true, category: true, storeSection: true, sourcePigTag: true },
              },
            },
          },
        },
      });
    } catch (colErr) {
      if (!isMissingOrderProofColumnError(colErr)) throw colErr;
      order = await prisma.storeOrder.findUnique({
        where: { orderNumber },
        select: {
          orderNumber: true,
          status: true,
          customerName: true,
          customerEmail: true,
          customerPhone: true,
          subtotalAmount: true,
          discountTotal: true,
          totalAmount: true,
          paymentMethod: true,
          paymentReference: true,
          shippingAddress: true,
          notes: true,
          createdAt: true,
          updatedAt: true,
          items: {
            select: {
              quantity: true,
              originalPrice: true,
              discountAmount: true,
              price: true,
              product: {
                select: { name: true, category: true, storeSection: true, sourcePigTag: true },
              },
            },
          },
        },
      });
    }

    if (!order) {
      return jsonWithCors({ error: "Order not found." }, { status: 404 });
    }

    if (contact) {
      const normalizedContact = contact.replace(/[\s\-().]/g, "").toLowerCase();
      const emailMatch = order.customerEmail?.toLowerCase() === normalizedContact;
      const phoneMatch = order.customerPhone
        ?.replace(/[\s\-().]/g, "")
        .endsWith(normalizedContact.slice(-8));
      if (!emailMatch && !phoneMatch) {
        return jsonWithCors(
          { error: "Order number and phone/email do not match." },
          { status: 403 }
        );
      }
    }

    return jsonWithCors({
      success: true,
      order: {
        orderNumber: order.orderNumber,
        status: order.status,
        customerName: order.customerName,
        subtotalAmount: (order.subtotalAmount ?? order.totalAmount).toString(),
        discountTotal: (order.discountTotal ?? 0).toString(),
        totalAmount: order.totalAmount.toString(),
        paymentMethod: order.paymentMethod,
        paymentReference: order.paymentReference ?? null,
        paymentCode: order.paymentCode ?? null,
        paymentProofMessage: order.paymentProofMessage ?? null,
        paymentProofImage: order.paymentProofImage ?? null,
        shippingAddress: order.shippingAddress ?? null,
        notes: order.notes ?? null,
        createdAt: order.createdAt.toISOString(),
        updatedAt: order.updatedAt.toISOString(),
        items: (order.items ?? []).map((item) => ({
          name: item.product?.name || "Product",
          category: item.product?.category || "General",
          storeSection: item.product?.storeSection || "ANIMALS",
          sourcePigTag: item.product?.sourcePigTag ?? null,
          quantity: item.quantity,
          originalPrice: (item.originalPrice ?? item.price).toString(),
          discountAmount: (item.discountAmount ?? 0).toString(),
          price: item.price.toString(),
        })),
      },
    });
  } catch (err) {
    if (isSupabaseTableMissingError(err)) {
      return jsonWithCors(
        { error: "E-Commerce tables are not yet provisioned in Supabase." },
        { status: 503 }
      );
    }
    console.error("Order track error:", err);
    return jsonWithCors({ error: "Failed to track order." }, { status: 500 });
  }
}

type CheckoutItemInput = {
  productId: string;
  quantity: number;
};

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";

    let customerName = "";
    let customerEmail: string | null = null;
    let customerPhone: string | null = null;
    let shippingAddress: string | null = null;
    let paymentMethod = "MTN MoMo";
    let paymentReference: string | null = null;
    let paymentCode: string | null = null;
    let paymentProofMessage: string | null = null;
    let paymentProofImageInput: string | null = null;
    let paymentProofFile: File | null = null;
    let notes: string | null = null;
    let items: CheckoutItemInput[] = [];

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      customerName = String(formData.get("customerName") || "").trim();
      customerEmail = String(formData.get("customerEmail") || "").trim().toLowerCase() || null;
      customerPhone = String(formData.get("customerPhone") || "").trim() || null;
      shippingAddress = String(formData.get("shippingAddress") || "").trim() || null;
      paymentMethod = String(formData.get("paymentMethod") || "MTN MoMo").trim();
      paymentReference = String(formData.get("paymentReference") || "").trim() || null;
      paymentCode = String(formData.get("paymentCode") || "").trim() || null;
      paymentProofMessage = String(formData.get("paymentProofMessage") || "").trim() || null;
      paymentProofImageInput = String(formData.get("paymentProofImage") || "").trim() || null;
      const fileEntry = formData.get("paymentProofFile");
      paymentProofFile = fileEntry instanceof File && fileEntry.size > 0 ? fileEntry : null;
      notes = String(formData.get("notes") || "").trim() || null;
      const itemsRaw = formData.get("items");
      if (typeof itemsRaw === "string" && itemsRaw.trim()) {
        items = JSON.parse(itemsRaw) as CheckoutItemInput[];
      }
    } else {
      const body = (await req.json()) as {
        customerName?: string;
        customerEmail?: string;
        customerPhone?: string;
        shippingAddress?: string;
        paymentMethod?: string;
        paymentReference?: string;
        paymentCode?: string;
        paymentProofMessage?: string;
        paymentProofImage?: string;
        notes?: string;
        items?: CheckoutItemInput[];
      };

      customerName = body.customerName?.trim() || "";
      customerEmail = body.customerEmail?.trim().toLowerCase() || null;
      customerPhone = body.customerPhone?.trim() || null;
      shippingAddress = body.shippingAddress?.trim() || null;
      paymentMethod = body.paymentMethod?.trim() || "MTN MoMo";
      paymentReference = body.paymentReference?.trim() || null;
      paymentCode = body.paymentCode?.trim() || null;
      paymentProofMessage = body.paymentProofMessage?.trim() || null;
      paymentProofImageInput = body.paymentProofImage?.trim() || null;
      notes = body.notes?.trim() || null;
      items = Array.isArray(body.items) ? body.items : [];
    }

    if (customerName.length < 2) {
      return jsonWithCors({ error: "Customer full name is required." }, { status: 400 });
    }
    if (!customerPhone && !customerEmail) {
      return jsonWithCors(
        { error: "Provide at least a telephone number or email address." },
        { status: 400 }
      );
    }
    if (items.length === 0) {
      return jsonWithCors({ error: "Cart cannot be empty." }, { status: 400 });
    }

    const isCashOnDelivery = /cash/i.test(paymentMethod);
    const hasAnyProof = Boolean(
      paymentProofMessage || paymentProofImageInput || paymentProofFile || paymentReference
    );
    if (!isCashOnDelivery && !hasAnyProof) {
      return jsonWithCors(
        {
          error:
            "Payment proof is required: paste your paid confirmation SMS/message or upload a payment screenshot image.",
        },
        { status: 400 }
      );
    }

    let paymentProofImage: string | null = null;
    try {
      if (paymentProofFile) {
        paymentProofImage = await uploadToProductImageBucket(paymentProofFile);
      } else if (paymentProofImageInput) {
        paymentProofImage = await resolvePaymentProofImage(paymentProofImageInput);
      }
    } catch (imgErr) {
      return jsonWithCors(
        {
          error:
            imgErr instanceof Error
              ? imgErr.message
              : "Invalid payment screenshot image.",
        },
        { status: 400 }
      );
    }

    if (!paymentCode) {
      const codeSetting = await prisma.systemSetting
        .findUnique({
          where: { key: ECOMMERCE_PAYMENT_CODE_KEY },
          select: { value: true },
        })
        .catch(() => null);
      paymentCode = codeSetting?.value?.trim() || null;
    }

    const requestedMap = new Map<string, number>();
    for (const item of items) {
      const pid = String(item?.productId || "").trim();
      const qty = Number(item?.quantity);
      if (!pid || !Number.isInteger(qty) || qty < 1) {
        return jsonWithCors({ error: "Invalid cart item or quantity." }, { status: 400 });
      }
      requestedMap.set(pid, (requestedMap.get(pid) ?? 0) + qty);
    }

    const productIds = Array.from(requestedMap.keys());
    const dbProducts = await prisma.storeProduct.findMany({
      where: { id: { in: productIds } },
    });
    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    let subtotalAmount = new Prisma.Decimal(0);
    let discountTotal = new Prisma.Decimal(0);
    let totalAmount = new Prisma.Decimal(0);

    const verifiedLines: Array<{
      product: (typeof dbProducts)[number];
      quantity: number;
      originalPrice: Prisma.Decimal;
      discountPerUnit: Prisma.Decimal;
      unitPrice: Prisma.Decimal;
    }> = [];

    for (const [pid, qty] of requestedMap.entries()) {
      const product = productMap.get(pid);
      if (!product || !product.isAvailable) {
        return jsonWithCors(
          { error: `Product is no longer available for purchase.` },
          { status: 400 }
        );
      }
      if (product.stock < qty) {
        return jsonWithCors(
          { error: `Insufficient stock for "${product.name}" (available: ${product.stock}).` },
          { status: 409 }
        );
      }
      if (product.pigId) {
        const clearance = await checkPigVetClearance(product.pigId, "SALE");
        if (!clearance.cleared) {
          return jsonWithCors(
            { error: `Livestock item "${product.name}" is temporarily unavailable pending vet clearance.` },
            { status: 409 }
          );
        }
      }

      const pricing = getEffectiveProductPrice(product);
      const originalPrice = new Prisma.Decimal(pricing.originalPrice.toFixed(2));
      const unitPrice = new Prisma.Decimal(pricing.effectivePrice.toFixed(2));
      const discountPerUnit = new Prisma.Decimal(pricing.discountAmountPerUnit.toFixed(2));

      subtotalAmount = subtotalAmount.plus(originalPrice.mul(qty));
      discountTotal = discountTotal.plus(discountPerUnit.mul(qty));
      totalAmount = totalAmount.plus(unitPrice.mul(qty));

      verifiedLines.push({
        product,
        quantity: qty,
        originalPrice,
        discountPerUnit,
        unitPrice,
      });
    }

    const orderNumber = generateOrderNumber();

    let createdOrder: { id: string; orderNumber: string; status: OrderStatus };
    try {
      createdOrder = await prisma.storeOrder.create({
        data: {
          orderNumber,
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          subtotalAmount,
          discountTotal,
          totalAmount,
          status: OrderStatus.PENDING,
          paymentMethod,
          paymentReference,
          paymentCode,
          paymentProofMessage,
          paymentProofImage,
          notes,
        },
        select: { id: true, orderNumber: true, status: true },
      });
    } catch (colErr) {
      if (!isMissingOrderProofColumnError(colErr)) throw colErr;
      const fallbackNotes = [
        notes,
        paymentCode ? `Pay Code: ${paymentCode}` : null,
        paymentProofMessage ? `Paid SMS: ${paymentProofMessage}` : null,
      ]
        .filter(Boolean)
        .join(" | ");
      createdOrder = await prisma.storeOrder.create({
        data: {
          orderNumber,
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          subtotalAmount,
          discountTotal,
          totalAmount,
          status: OrderStatus.PENDING,
          paymentMethod,
          paymentReference,
          notes: fallbackNotes || null,
        },
        select: { id: true, orderNumber: true, status: true },
      });
    }

    for (const line of verifiedLines) {
      await prisma.storeOrderItem.create({
        data: {
          orderId: createdOrder.id,
          productId: line.product.id,
          quantity: line.quantity,
          originalPrice: line.originalPrice,
          discountAmount: line.discountPerUnit.mul(line.quantity),
          price: line.unitPrice,
        },
      });

      const remainingStock = Math.max(0, line.product.stock - line.quantity);
      await prisma.storeProduct.update({
        where: { id: line.product.id },
        data: { stock: remainingStock },
      });

      if (remainingStock === 0) {
        if (line.product.pigId) {
          await prisma.pig.update({
            where: { id: line.product.pigId },
            data: { status: PigStatus.SOLD },
          });
        }
      }
    }

    // Notify both Project Manager (Gebyian) and Super Admins about incoming Gebyian Network order & any stocked-out items
    const managers = await prisma.user.findMany({
      where: {
        role: { in: [Role.PROJECT_MANAGER, Role.SUPER_ADMIN] },
        isActive: true,
        deletedAt: null,
      },
      select: { id: true },
    });
    if (managers.length > 0) {
      const itemSummary = verifiedLines
        .map((l) => `${l.quantity}x ${l.product.name}`)
        .join(", ");
      const proofSummaryParts = [
        paymentCode ? `Code: ${paymentCode}` : null,
        paymentProofMessage ? "Paid SMS attached" : null,
        paymentProofImage ? "Screenshot attached" : null,
      ].filter(Boolean);
      const proofText = proofSummaryParts.length > 0 ? ` [${proofSummaryParts.join(", ")}]` : "";

      const orderAlerts = managers.map((m) => ({
        userId: m.id,
        type: NotificationType.INFO,
        title: `New Gebyian Network Order ${orderNumber}`,
        message: `${customerName} (${customerPhone || customerEmail || "no contact"}) ordered ${itemSummary} totaling ${totalAmount.toString()} RWF (${paymentMethod})${proofText}.`,
        relatedEntity: "STORE_ORDER",
        relatedEntityId: createdOrder.id,
      }));

      const stockedOutLines = verifiedLines.filter(
        (l) => Math.max(0, l.product.stock - l.quantity) === 0
      );
      const stockOutAlerts = stockedOutLines.flatMap((l) =>
        managers.map((m) => ({
          userId: m.id,
          type: NotificationType.WARNING,
          title: `Stocked Out Alert: ${l.product.name}`,
          message: `"${l.product.name}" reached 0 stock after order ${orderNumber}. Its item name remains in Gebyian Network marked Stocked Out for restocking.`,
          relatedEntity: "STORE_PRODUCT",
          relatedEntityId: l.product.id,
        }))
      );

      await prisma.notification.createMany({
        data: [...orderAlerts, ...stockOutAlerts],
      });
    }

    await prisma.auditLog.create({
      data: {
        role: "STOREFRONT",
        action: "ORDER_PLACED",
        entity: "STORE_ORDER",
        entityId: createdOrder.id,
        newValue: {
          orderNumber,
          customerName,
          subtotalAmount: subtotalAmount.toString(),
          discountTotal: discountTotal.toString(),
          totalAmount: totalAmount.toString(),
          paymentMethod,
          paymentCode,
          paymentReference,
          hasPaymentProofMessage: Boolean(paymentProofMessage),
          hasPaymentProofImage: Boolean(paymentProofImage),
          itemCount: verifiedLines.length,
        },
      },
    });

    return jsonWithCors(
      {
        success: true,
        order: {
          id: createdOrder.id,
          orderNumber: createdOrder.orderNumber,
          status: createdOrder.status,
          subtotalAmount: subtotalAmount.toString(),
          discountTotal: discountTotal.toString(),
          totalAmount: totalAmount.toString(),
          paymentMethod,
          paymentCode,
          paymentReference,
          paymentProofMessage,
          paymentProofImage,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (isSupabaseTableMissingError(err)) {
      return jsonWithCors(
        { error: "E-Commerce tables are not yet provisioned in Supabase." },
        { status: 503 }
      );
    }
    console.error("E-Commerce checkout POST error:", err);
    return jsonWithCors({ error: "Failed to place order." }, { status: 500 });
  }
}

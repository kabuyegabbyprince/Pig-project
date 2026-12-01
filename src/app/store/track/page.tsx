import { prisma, isSupabaseTableMissingError } from "@/lib/prisma";
import { TrackOrderClient, type TrackedOrderData } from "@/components/public/TrackOrderClient";

export const dynamic = "force-dynamic";

function isMissingOrderProofColumnError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? "");
  return /payment_code|payment_proof_message|payment_proof_image/i.test(msg);
}

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ orderNumber?: string }>;
}) {
  const params = await searchParams;
  const orderNumber = params.orderNumber?.trim().toUpperCase() || "";

  let initialOrder: TrackedOrderData | null = null;
  let initialError = "";

  if (orderNumber) {
    try {
      let found: {
        orderNumber: string;
        status: string;
        customerName: string;
        subtotalAmount: { toString(): string };
        discountTotal: { toString(): string };
        totalAmount: { toString(): string };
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
          originalPrice: { toString(): string } | null;
          discountAmount: { toString(): string };
          price: { toString(): string };
          product: { name: string; category: string | null; sourcePigTag: string | null } | null;
        }>;
      } | null = null;

      try {
        found = await prisma.storeOrder.findUnique({
          where: { orderNumber },
          include: {
            items: {
              include: {
                product: { select: { name: true, category: true, sourcePigTag: true } },
              },
            },
          },
        });
      } catch (colErr) {
        if (!isMissingOrderProofColumnError(colErr)) throw colErr;
        found = await prisma.storeOrder.findUnique({
          where: { orderNumber },
          select: {
            orderNumber: true,
            status: true,
            customerName: true,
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
                product: { select: { name: true, category: true, sourcePigTag: true } },
              },
            },
          },
        });
      }

      if (!found) {
        initialError = "Order not found.";
      } else {
        initialOrder = {
          orderNumber: found.orderNumber,
          status: found.status,
          customerName: found.customerName,
          subtotalAmount: (found.subtotalAmount ?? found.totalAmount).toString(),
          discountTotal: (found.discountTotal ?? 0).toString(),
          totalAmount: found.totalAmount.toString(),
          paymentMethod: found.paymentMethod,
          paymentReference: found.paymentReference ?? null,
          paymentCode: found.paymentCode ?? null,
          paymentProofMessage: found.paymentProofMessage ?? null,
          paymentProofImage: found.paymentProofImage ?? null,
          shippingAddress: found.shippingAddress ?? null,
          notes: found.notes ?? null,
          createdAt: found.createdAt.toISOString(),
          updatedAt: found.updatedAt.toISOString(),
          items: (found.items ?? []).map((item) => ({
            name: item.product?.name || "Product",
            category: item.product?.category || "General",
            sourcePigTag: item.product?.sourcePigTag ?? null,
            quantity: item.quantity,
            originalPrice: (item.originalPrice ?? item.price).toString(),
            discountAmount: (item.discountAmount ?? 0).toString(),
            price: item.price.toString(),
          })),
        };
      }
    } catch (err) {
      if (isSupabaseTableMissingError(err)) {
        initialError = "E-Commerce tables are not yet provisioned in Supabase.";
      } else {
        initialError = "Could not retrieve order details.";
      }
    }
  }

  return (
    <TrackOrderClient
      initialOrderNumber={orderNumber}
      initialOrder={initialOrder}
      initialError={initialError}
    />
  );
}

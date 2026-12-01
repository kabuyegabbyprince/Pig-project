-- ============================================================================
-- PIG PROJECT RWANDA & GEBYIAN NETWORK — IDEMPOTENT SUPABASE UPDATE SQL
-- Safe to run multiple times in Supabase SQL Editor.
-- ============================================================================

-- 1. Store Orders: Manager Payment Code + Buyer Payment Proof (Paid Message or Screenshot)
ALTER TABLE "store_orders" ADD COLUMN IF NOT EXISTS "shipping_address" TEXT;
ALTER TABLE "store_orders" ADD COLUMN IF NOT EXISTS "payment_reference" TEXT;
ALTER TABLE "store_orders" ADD COLUMN IF NOT EXISTS "payment_code" TEXT;
ALTER TABLE "store_orders" ADD COLUMN IF NOT EXISTS "payment_proof_message" TEXT;
ALTER TABLE "store_orders" ADD COLUMN IF NOT EXISTS "payment_proof_image" TEXT;
ALTER TABLE "store_orders" ADD COLUMN IF NOT EXISTS "subtotal_amount" NUMERIC(12, 2) NOT NULL DEFAULT 0;
ALTER TABLE "store_orders" ADD COLUMN IF NOT EXISTS "discount_total" NUMERIC(12, 2) NOT NULL DEFAULT 0;

-- 2. SystemSetting default row for Gebyian E-Commerce Payment Code (editable by Project Manager / Admin)
INSERT INTO "SystemSetting" ("id", "key", "value", "description", "createdAt", "updatedAt")
VALUES (
  'ecom-payment-code-default',
  'ECOMMERCE_PAYMENT_CODE',
  '',
  'Gebyian Network E-Commerce MoMo/Pay Code configured by Project Manager for buyer checkout payments.',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
)
ON CONFLICT ("key") DO NOTHING;

INSERT INTO "SystemSetting" ("id", "key", "value", "description", "createdAt", "updatedAt")
VALUES (
  'ecom-payment-label-default',
  'ECOMMERCE_PAYMENT_LABEL',
  'Gebyian Network — Pig Project Rwanda',
  'Recipient name / payment instruction shown next to the E-Commerce Payment Code at checkout.',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
)
ON CONFLICT ("key") DO NOTHING;

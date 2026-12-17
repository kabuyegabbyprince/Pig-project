-- update.sql: Database schema updates for Partner / Investor Portal & Super Admin Approval

-- 1. Add PARTNER role to Role enum (if using PostgreSQL enum)
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'PARTNER';

-- 2. Add approval status and signup intent ("DONATE" vs "INVEST") to users table
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "is_approved" BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "signup_intent" VARCHAR(30) DEFAULT 'DONATE';

-- 3. Create partner investments / funding pledges table
CREATE TABLE IF NOT EXISTS "partner_investments" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "amount_usd" DOUBLE PRECISION NOT NULL,
    "tier_label" VARCHAR(100) NOT NULL,
    "families_funded" INTEGER NOT NULL,
    "pigs_funded" INTEGER NOT NULL,
    "status" VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "partner_investments_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "partner_investments_user_id_idx" ON "partner_investments"("user_id");

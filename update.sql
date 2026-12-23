-- =============================================================================
-- Pig Project Rwanda - Database Update Script (update.sql)
--
-- Note:
--   1. NO SEEDS are included in this script.
--   2. Available tables are altered using ALTER TABLE ... ADD COLUMN IF NOT EXISTS.
--   3. Only unavailable (new) tables for Partners and Donors are created using
--      CREATE TABLE IF NOT EXISTS.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. ENUM EXTENSIONS (Role Type)
-- -----------------------------------------------------------------------------

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'Role') THEN
        BEGIN
            ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'PARTNER';
        EXCEPTION WHEN duplicate_object THEN NULL; END;

        BEGIN
            ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'DONOR';
        EXCEPTION WHEN duplicate_object THEN NULL; END;

        BEGIN
            ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'COOPERATIVE_LEADER';
        EXCEPTION WHEN duplicate_object THEN NULL; END;

        BEGIN
            ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'COOPERATIVE_MEMBER';
        EXCEPTION WHEN duplicate_object THEN NULL; END;

        BEGIN
            ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'CELL_MANAGER';
        EXCEPTION WHEN duplicate_object THEN NULL; END;

        BEGIN
            ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'PROJECT_MANAGER';
        EXCEPTION WHEN duplicate_object THEN NULL; END;
    END IF;
END $$;

-- -----------------------------------------------------------------------------
-- 2. ALTER AVAILABLE TABLES
-- -----------------------------------------------------------------------------

-- 2.1 ALTER available "User" table (Prisma schema)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'User') THEN
        ALTER TABLE public."User" ADD COLUMN IF NOT EXISTS "active" BOOLEAN NOT NULL DEFAULT true;
        ALTER TABLE public."User" ADD COLUMN IF NOT EXISTS "is_approved" BOOLEAN NOT NULL DEFAULT true;
        ALTER TABLE public."User" ADD COLUMN IF NOT EXISTS "signup_intent" VARCHAR(30) DEFAULT 'DONATE';
        ALTER TABLE public."User" ADD COLUMN IF NOT EXISTS "approved_by_id" TEXT;
        ALTER TABLE public."User" ADD COLUMN IF NOT EXISTS "approved_at" TIMESTAMPTZ;
        ALTER TABLE public."User" ADD COLUMN IF NOT EXISTS "rejection_reason" TEXT;
        ALTER TABLE public."User" ADD COLUMN IF NOT EXISTS "cooperative_id" TEXT;
        ALTER TABLE public."User" ADD COLUMN IF NOT EXISTS "must_change_password" BOOLEAN NOT NULL DEFAULT false;
        ALTER TABLE public."User" ADD COLUMN IF NOT EXISTS "national_id" TEXT;
        ALTER TABLE public."User" ADD COLUMN IF NOT EXISTS "district_name" TEXT;
        ALTER TABLE public."User" ADD COLUMN IF NOT EXISTS "sector_name" TEXT;
        ALTER TABLE public."User" ADD COLUMN IF NOT EXISTS "cell_name" TEXT;
        ALTER TABLE public."User" ADD COLUMN IF NOT EXISTS "village_name" TEXT;
        ALTER TABLE public."User" ADD COLUMN IF NOT EXISTS "address" TEXT;

        CREATE INDEX IF NOT EXISTS "User_is_approved_idx" ON public."User" ("is_approved");
        CREATE INDEX IF NOT EXISTS "User_signup_intent_idx" ON public."User" ("signup_intent");
        CREATE INDEX IF NOT EXISTS "User_cooperative_id_idx" ON public."User" ("cooperative_id");
    END IF;
END $$;

-- 2.2 ALTER available "users" table (Backend / Legacy schema)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'users') THEN
        ALTER TABLE public."users" ADD COLUMN IF NOT EXISTS "is_approved" BOOLEAN NOT NULL DEFAULT true;
        ALTER TABLE public."users" ADD COLUMN IF NOT EXISTS "signup_intent" VARCHAR(30) DEFAULT 'DONATE';
        ALTER TABLE public."users" ADD COLUMN IF NOT EXISTS "approved_by_id" VARCHAR(100);
        ALTER TABLE public."users" ADD COLUMN IF NOT EXISTS "approved_at" TIMESTAMPTZ;
        ALTER TABLE public."users" ADD COLUMN IF NOT EXISTS "rejection_reason" TEXT;
        ALTER TABLE public."users" ADD COLUMN IF NOT EXISTS "cooperative_id" TEXT;
        ALTER TABLE public."users" ADD COLUMN IF NOT EXISTS "must_change_password" BOOLEAN NOT NULL DEFAULT false;
        ALTER TABLE public."users" ADD COLUMN IF NOT EXISTS "national_id" TEXT;
        ALTER TABLE public."users" ADD COLUMN IF NOT EXISTS "district_name" TEXT;
        ALTER TABLE public."users" ADD COLUMN IF NOT EXISTS "sector_name" TEXT;
        ALTER TABLE public."users" ADD COLUMN IF NOT EXISTS "cell_name" TEXT;
        ALTER TABLE public."users" ADD COLUMN IF NOT EXISTS "village_name" TEXT;
        ALTER TABLE public."users" ADD COLUMN IF NOT EXISTS "address" TEXT;

        CREATE INDEX IF NOT EXISTS "users_is_approved_idx" ON public."users" ("is_approved");
        CREATE INDEX IF NOT EXISTS "users_signup_intent_idx" ON public."users" ("signup_intent");
    END IF;
END $$;

-- 2.3 ALTER available "Pig" table
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'Pig') THEN
        ALTER TABLE public."Pig" ADD COLUMN IF NOT EXISTS "cooperative_id" TEXT;
        ALTER TABLE public."Pig" ADD COLUMN IF NOT EXISTS "owner_member_id" TEXT;
        ALTER TABLE public."Pig" ADD COLUMN IF NOT EXISTS "owner_member_name" TEXT;
        ALTER TABLE public."Pig" ADD COLUMN IF NOT EXISTS "pig_type" TEXT;
        ALTER TABLE public."Pig" ADD COLUMN IF NOT EXISTS "days_age" INTEGER;
        ALTER TABLE public."Pig" ADD COLUMN IF NOT EXISTS "batch_code" TEXT;
        ALTER TABLE public."Pig" ADD COLUMN IF NOT EXISTS "stocked_by_finance_id" TEXT;

        CREATE INDEX IF NOT EXISTS "Pig_cooperative_id_idx" ON public."Pig" ("cooperative_id");
        CREATE INDEX IF NOT EXISTS "Pig_owner_member_id_idx" ON public."Pig" ("owner_member_id");
    END IF;
END $$;

-- 2.4 ALTER available "store_orders" table
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'store_orders') THEN
        ALTER TABLE public.store_orders ADD COLUMN IF NOT EXISTS payment_code TEXT;
        ALTER TABLE public.store_orders ADD COLUMN IF NOT EXISTS payment_proof_message TEXT;
        ALTER TABLE public.store_orders ADD COLUMN IF NOT EXISTS payment_proof_image TEXT;
    END IF;
END $$;

-- 2.5 ALTER available "SystemSetting" table
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'SystemSetting') THEN
        ALTER TABLE public."SystemSetting" ADD COLUMN IF NOT EXISTS "updated_by_id" TEXT;
    END IF;
END $$;

-- -----------------------------------------------------------------------------
-- 3. CREATE ONLY UNAVAILABLE TABLES (New Partner & Donor Infrastructure)
-- -----------------------------------------------------------------------------

-- 3.1 Partner Investments / Capital Pledges Table
CREATE TABLE IF NOT EXISTS public.partner_investments (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    organization_name TEXT,
    contact_name TEXT NOT NULL,
    contact_email TEXT NOT NULL,
    contact_phone TEXT,
    tier_label VARCHAR(100) NOT NULL,
    investment_type VARCHAR(50) NOT NULL DEFAULT 'REVOLVING_LIVESTOCK',
    amount_rwf NUMERIC(14, 2) NOT NULL,
    amount_usd NUMERIC(12, 2),
    currency VARCHAR(10) NOT NULL DEFAULT 'RWF',
    target_district TEXT,
    target_sector TEXT,
    target_cell TEXT,
    families_funded INTEGER NOT NULL DEFAULT 1,
    pigs_funded INTEGER NOT NULL DEFAULT 1,
    revolving_piglets_expected INTEGER NOT NULL DEFAULT 2,
    vet_care_months INTEGER NOT NULL DEFAULT 12,
    annual_manure_tons NUMERIC(8, 2) DEFAULT 0,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    payment_method VARCHAR(50) DEFAULT 'BANK_TRANSFER',
    payment_reference VARCHAR(100),
    notes TEXT,
    partnership_agreement_url TEXT,
    reviewed_by_id TEXT,
    reviewed_at TIMESTAMPTZ,
    rejection_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS partner_investments_user_id_idx ON public.partner_investments (user_id);
CREATE INDEX IF NOT EXISTS partner_investments_status_idx ON public.partner_investments (status);
CREATE INDEX IF NOT EXISTS partner_investments_tier_label_idx ON public.partner_investments (tier_label);
CREATE INDEX IF NOT EXISTS partner_investments_created_at_idx ON public.partner_investments (created_at DESC);

-- 3.2 Donations Tracking Table
CREATE TABLE IF NOT EXISTS public.donations (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    donor_name TEXT NOT NULL,
    donor_email TEXT,
    donor_phone TEXT,
    amount NUMERIC(14, 2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'RWF',
    amount_rwf NUMERIC(14, 2),
    amount_usd NUMERIC(12, 2) DEFAULT 0,
    families_supported INTEGER NOT NULL DEFAULT 1,
    pigs_supported INTEGER NOT NULL DEFAULT 1,
    donation_type VARCHAR(50) NOT NULL DEFAULT 'ONE_TIME',
    allocated_cooperative_id TEXT,
    allocated_district TEXT,
    payment_method VARCHAR(50) DEFAULT 'MOBILE_MONEY',
    payment_reference VARCHAR(100),
    status VARCHAR(30) NOT NULL DEFAULT 'CONFIRMED',
    is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
    message TEXT,
    receipt_url TEXT,
    certificate_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS donations_user_id_idx ON public.donations (user_id);
CREATE INDEX IF NOT EXISTS donations_donor_email_idx ON public.donations (donor_email);
CREATE INDEX IF NOT EXISTS donations_status_idx ON public.donations (status);
CREATE INDEX IF NOT EXISTS donations_type_idx ON public.donations (donation_type);
CREATE INDEX IF NOT EXISTS donations_created_at_idx ON public.donations (created_at DESC);

-- 3.3 Partner Inquiries & Contact Form Submissions Table
CREATE TABLE IF NOT EXISTS public.partner_inquiries (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    organization TEXT,
    inquiry_type VARCHAR(100) NOT NULL DEFAULT 'Funding partnership',
    estimated_budget_rwf NUMERIC(14, 2),
    estimated_budget_usd NUMERIC(12, 2),
    preferred_contact_method VARCHAR(50) DEFAULT 'EMAIL',
    message TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'NEW',
    assigned_to_id TEXT,
    admin_reply TEXT,
    replied_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS partner_inquiries_email_idx ON public.partner_inquiries (email);
CREATE INDEX IF NOT EXISTS partner_inquiries_status_idx ON public.partner_inquiries (status);
CREATE INDEX IF NOT EXISTS partner_inquiries_inquiry_type_idx ON public.partner_inquiries (inquiry_type);
CREATE INDEX IF NOT EXISTS partner_inquiries_created_at_idx ON public.partner_inquiries (created_at DESC);

-- 3.4 Impact Simulator Telemetry Table
CREATE TABLE IF NOT EXISTS public.impact_simulations (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    simulated_amount_rwf NUMERIC(14, 2) NOT NULL,
    simulated_amount_usd NUMERIC(12, 2),
    simulated_pigs INTEGER NOT NULL,
    simulated_families INTEGER NOT NULL,
    simulated_revolving_piglets INTEGER NOT NULL,
    simulated_manure_tons NUMERIC(8, 2) NOT NULL,
    simulated_vet_visits INTEGER NOT NULL,
    action_taken VARCHAR(50) DEFAULT 'VIEWED',
    session_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS impact_simulations_created_at_idx ON public.impact_simulations (created_at DESC);

-- 2.6 ALTER available "Beneficiary" and "cooperatives" tables for Workbook Traceability
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'Beneficiary') THEN
        ALTER TABLE public."Beneficiary" ADD COLUMN IF NOT EXISTS "project_area" TEXT;
        ALTER TABLE public."Beneficiary" ADD COLUMN IF NOT EXISTS "iherena" VARCHAR(50);
        ALTER TABLE public."Beneficiary" ADD COLUMN IF NOT EXISTS "executive_team" TEXT;
        ALTER TABLE public."Beneficiary" ADD COLUMN IF NOT EXISTS "raw_cooperative_name" TEXT;
        ALTER TABLE public."Beneficiary" ADD COLUMN IF NOT EXISTS "source_worksheet" TEXT;
        ALTER TABLE public."Beneficiary" ADD COLUMN IF NOT EXISTS "source_row" INTEGER;
        ALTER TABLE public."Beneficiary" ADD COLUMN IF NOT EXISTS "source_sn" INTEGER;
        ALTER TABLE public."Beneficiary" ADD COLUMN IF NOT EXISTS "import_batch_id" TEXT;

        CREATE INDEX IF NOT EXISTS "Beneficiary_project_area_idx" ON public."Beneficiary" ("project_area");
        CREATE INDEX IF NOT EXISTS "Beneficiary_source_row_idx" ON public."Beneficiary" ("source_worksheet", "source_row");
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'cooperatives') THEN
        ALTER TABLE public.cooperatives ADD COLUMN IF NOT EXISTS project_area TEXT;
        ALTER TABLE public.cooperatives ADD COLUMN IF NOT EXISTS cached_member_count INTEGER;
        ALTER TABLE public.cooperatives ADD COLUMN IF NOT EXISTS members_formula TEXT;
        ALTER TABLE public.cooperatives ADD COLUMN IF NOT EXISTS source_worksheet TEXT;
        ALTER TABLE public.cooperatives ADD COLUMN IF NOT EXISTS source_row INTEGER;
        ALTER TABLE public.cooperatives ADD COLUMN IF NOT EXISTS import_batch_id TEXT;

        -- Expand max_members check constraint to support workbook cooperative sizes (e.g. 17 & 18)
        ALTER TABLE public.cooperatives DROP CONSTRAINT IF EXISTS cooperatives_max_members_check;
        ALTER TABLE public.cooperatives ADD CONSTRAINT cooperatives_max_members_check CHECK (max_members BETWEEN 1 AND 100);

        CREATE INDEX IF NOT EXISTS cooperatives_project_area_idx ON public.cooperatives (project_area);
    END IF;
END $$;

-- -----------------------------------------------------------------------------
-- 3.5 CREATE UNAVAILABLE WORKBOOK IMPORT & RECONCILIATION TABLES
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.import_batches (
    id TEXT PRIMARY KEY,
    workbook_filename TEXT NOT NULL,
    declared_banner_title TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'COMPLETED',
    total_beneficiary_rows INTEGER NOT NULL DEFAULT 0,
    total_cooperatives INTEGER NOT NULL DEFAULT 0,
    total_project_areas INTEGER NOT NULL DEFAULT 0,
    total_executives INTEGER NOT NULL DEFAULT 0,
    total_meetings INTEGER NOT NULL DEFAULT 0,
    counts_json JSONB,
    reconciliation_json JSONB,
    executed_by_id TEXT,
    executed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.project_areas (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    source_file TEXT,
    worksheet_name TEXT NOT NULL DEFAULT 'General Total',
    excel_row INTEGER NOT NULL,
    formula_total TEXT,
    formula_male TEXT,
    formula_female TEXT,
    formula_gender_not_stated TEXT,
    formula_valid_ids TEXT,
    formula_missing_ids TEXT,
    cached_total INTEGER NOT NULL DEFAULT 0,
    cached_male INTEGER NOT NULL DEFAULT 0,
    cached_female INTEGER NOT NULL DEFAULT 0,
    cached_gender_not_stated INTEGER NOT NULL DEFAULT 0,
    cached_valid_ids INTEGER NOT NULL DEFAULT 0,
    cached_missing_ids INTEGER NOT NULL DEFAULT 0,
    import_batch_id TEXT REFERENCES public.import_batches(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS project_areas_name_idx ON public.project_areas (name);

CREATE TABLE IF NOT EXISTS public.cooperative_executives (
    id TEXT PRIMARY KEY,
    cooperative_id TEXT REFERENCES public.cooperatives(id) ON DELETE CASCADE,
    cooperative_name TEXT NOT NULL,
    project_area TEXT,
    worksheet_name TEXT NOT NULL DEFAULT 'Cooperatives',
    excel_row INTEGER NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    position TEXT NOT NULL,
    full_name TEXT NOT NULL,
    phone VARCHAR(50),
    remark TEXT,
    import_batch_id TEXT REFERENCES public.import_batches(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (worksheet_name, excel_row)
);

CREATE INDEX IF NOT EXISTS cooperative_executives_coop_id_idx ON public.cooperative_executives (cooperative_id);
CREATE INDEX IF NOT EXISTS cooperative_executives_full_name_idx ON public.cooperative_executives (full_name);

CREATE TABLE IF NOT EXISTS public.cooperative_meetings (
    id TEXT PRIMARY KEY,
    cooperative_id TEXT REFERENCES public.cooperatives(id) ON DELETE CASCADE,
    cooperative_name TEXT NOT NULL,
    project_area TEXT,
    worksheet_name TEXT NOT NULL DEFAULT 'Cooperatives',
    excel_row INTEGER NOT NULL,
    meeting_order INTEGER NOT NULL,
    label VARCHAR(50) NOT NULL,
    schedule_text TEXT NOT NULL,
    import_batch_id TEXT REFERENCES public.import_batches(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (worksheet_name, excel_row)
);

CREATE INDEX IF NOT EXISTS cooperative_meetings_coop_id_idx ON public.cooperative_meetings (cooperative_id);

CREATE TABLE IF NOT EXISTS public.import_row_sources (
    id TEXT PRIMARY KEY,
    import_batch_id TEXT NOT NULL REFERENCES public.import_batches(id) ON DELETE CASCADE,
    worksheet_name TEXT NOT NULL,
    excel_row INTEGER NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id TEXT,
    raw_formula_or_value JSONB NOT NULL,
    raw_cached_value JSONB NOT NULL,
    matched_existing BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(30) NOT NULL DEFAULT 'IMPORTED',
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (import_batch_id, worksheet_name, excel_row)
);

CREATE INDEX IF NOT EXISTS import_row_sources_entity_idx ON public.import_row_sources (entity_type, entity_id);

-- -----------------------------------------------------------------------------
-- 4. RELOAD SCHEMA CACHE
-- -----------------------------------------------------------------------------

NOTIFY pgrst, 'reload schema';

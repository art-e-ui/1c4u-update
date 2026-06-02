-- =========================================================================
--             1-CartForU: Add Missing Reseller Schema Columns
-- =========================================================================
-- Run this script in your Supabase SQL Editor to add the missing columns 
-- to public.users and public.reseller_profiles.
-- =========================================================================

BEGIN;

-- 1. Add missing columns to public.users
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS first_name TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS last_name TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS phone_number TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'Active';

-- 2. Add missing columns to public.reseller_profiles
ALTER TABLE public.reseller_profiles ADD COLUMN IF NOT EXISTS first_name TEXT;
ALTER TABLE public.reseller_profiles ADD COLUMN IF NOT EXISTS last_name TEXT;
ALTER TABLE public.reseller_profiles ADD COLUMN IF NOT EXISTS member_of_admin_id TEXT;
ALTER TABLE public.reseller_profiles ADD COLUMN IF NOT EXISTS referred_by_staff_id TEXT;
ALTER TABLE public.reseller_profiles ADD COLUMN IF NOT EXISTS referral_code TEXT;
ALTER TABLE public.reseller_profiles ADD COLUMN IF NOT EXISTS total_earnings NUMERIC DEFAULT 0;
ALTER TABLE public.reseller_profiles ADD COLUMN IF NOT EXISTS total_deposits NUMERIC DEFAULT 0;
ALTER TABLE public.reseller_profiles ADD COLUMN IF NOT EXISTS total_withdrawals NUMERIC DEFAULT 0;
ALTER TABLE public.reseller_profiles ADD COLUMN IF NOT EXISTS total_orders NUMERIC DEFAULT 0;
ALTER TABLE public.reseller_profiles ADD COLUMN IF NOT EXISTS pending_balance NUMERIC DEFAULT 0;
ALTER TABLE public.reseller_profiles ADD COLUMN IF NOT EXISTS usdt_address TEXT;
ALTER TABLE public.reseller_profiles ADD COLUMN IF NOT EXISTS bank_info JSONB DEFAULT '{}'::jsonb;

COMMIT;

-- Print confirmation
SELECT 'Successfully added missing reseller and user metadata columns to Supabase.' as status;

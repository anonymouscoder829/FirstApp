-- 015_tenant_admin_tour.sql
-- Tracks per-tenant completion of the first-login 5-step guided tour in Tenant Admin.
-- Existing tenants default to NULL so newly created and un-toured tenants see the tour once.

ALTER TABLE public.tenants
  ADD COLUMN IF NOT EXISTS admin_tour_completed_at timestamptz NULL;

COMMENT ON COLUMN public.tenants.admin_tour_completed_at IS
  'Timestamp when the tenant owner completed or skipped the 5-step first-login Tenant Admin tour.';

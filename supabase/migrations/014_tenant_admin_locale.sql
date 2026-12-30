-- ============================================================================
-- Migration 014: Per-Tenant Admin Panel Language Preference (`admin_locale`)
-- Supports: en (English), ta (Tamil), hi (Hindi), kn (Kannada),
--           ml (Malayalam), te (Telugu)
-- Scoped strictly per tenant row so one business never affects another.
-- ============================================================================

alter table public.tenants
  add column if not exists admin_locale text not null default 'en';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'tenants_admin_locale_check'
  ) then
    alter table public.tenants
      add constraint tenants_admin_locale_check
      check (admin_locale in ('en', 'ta', 'hi', 'kn', 'ml', 'te'));
  end if;
end $$;

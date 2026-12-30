-- ============================================================================
-- Migration 004: Defense-in-depth trigger preventing tenant_admin from
-- escalating plan_tier, status, subdomain, expiry, or admin-only fields.
-- ============================================================================

create or replace function private.protect_tenant_admin_columns()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Allow service_role / postgres (auth.uid() IS NULL) and platform admins
  if (select auth.uid()) is null or private.is_admin() then
    return new;
  end if;

  if new.subdomain is distinct from old.subdomain
    or new.custom_domain is distinct from old.custom_domain
    or new.custom_domain_status is distinct from old.custom_domain_status
    or new.business_type_id is distinct from old.business_type_id
    or new.theme_id is distinct from old.theme_id
    or new.plan_tier is distinct from old.plan_tier
    or new.status is distinct from old.status
    or new.is_demo is distinct from old.is_demo
    or new.trial_ends_on is distinct from old.trial_ends_on
    or new.subscription_ends_on is distinct from old.subscription_ends_on
    or new.flagged_content is distinct from old.flagged_content
    or new.internal_notes is distinct from old.internal_notes
    or new.storage_limit_mb is distinct from old.storage_limit_mb
  then
    raise exception 'Only platform administrators can modify protected tenant fields'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_tenants_protect_admin_columns on public.tenants;
create trigger trg_tenants_protect_admin_columns
  before update on public.tenants
  for each row
  execute function private.protect_tenant_admin_columns();

-- Restrict execution from public Data API callers
revoke execute on function private.protect_tenant_admin_columns() from public;

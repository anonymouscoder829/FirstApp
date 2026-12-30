-- ============================================================================
-- Migration 005: Advisor Fixes
--   1. Add covering index for composite FK tenants_theme_matches_business_type.
--   2. Split FOR ALL policies into explicit INSERT / UPDATE / DELETE policies
--      to eliminate overlapping permissive SELECT policies.
-- ============================================================================

create index if not exists idx_tenants_theme_bt_fk
  on public.tenants(theme_id, business_type_id);

-- business_types
drop policy if exists "catalog_superuser_write_business_types" on public.business_types;
create policy "catalog_superuser_insert_business_types" on public.business_types
  for insert to authenticated with check (private.is_superuser());
create policy "catalog_superuser_update_business_types" on public.business_types
  for update to authenticated using (private.is_superuser()) with check (private.is_superuser());
create policy "catalog_superuser_delete_business_types" on public.business_types
  for delete to authenticated using (private.is_superuser());

-- plan_tiers
drop policy if exists "catalog_superuser_write_plan_tiers" on public.plan_tiers;
create policy "catalog_superuser_insert_plan_tiers" on public.plan_tiers
  for insert to authenticated with check (private.is_superuser());
create policy "catalog_superuser_update_plan_tiers" on public.plan_tiers
  for update to authenticated using (private.is_superuser()) with check (private.is_superuser());
create policy "catalog_superuser_delete_plan_tiers" on public.plan_tiers
  for delete to authenticated using (private.is_superuser());

-- themes
drop policy if exists "catalog_superuser_write_themes" on public.themes;
create policy "catalog_superuser_insert_themes" on public.themes
  for insert to authenticated with check (private.is_superuser());
create policy "catalog_superuser_update_themes" on public.themes
  for update to authenticated using (private.is_superuser()) with check (private.is_superuser());
create policy "catalog_superuser_delete_themes" on public.themes
  for delete to authenticated using (private.is_superuser());

-- features
drop policy if exists "catalog_superuser_write_features" on public.features;
create policy "catalog_superuser_insert_features" on public.features
  for insert to authenticated with check (private.is_superuser());
create policy "catalog_superuser_update_features" on public.features
  for update to authenticated using (private.is_superuser()) with check (private.is_superuser());
create policy "catalog_superuser_delete_features" on public.features
  for delete to authenticated using (private.is_superuser());

-- tier_features
drop policy if exists "catalog_superuser_write_tier_features" on public.tier_features;
create policy "catalog_superuser_insert_tier_features" on public.tier_features
  for insert to authenticated with check (private.is_superuser());
create policy "catalog_superuser_update_tier_features" on public.tier_features
  for update to authenticated using (private.is_superuser()) with check (private.is_superuser());
create policy "catalog_superuser_delete_tier_features" on public.tier_features
  for delete to authenticated using (private.is_superuser());

-- tenant_feature_overrides
drop policy if exists "feature_overrides_superuser_write" on public.tenant_feature_overrides;
create policy "feature_overrides_superuser_insert" on public.tenant_feature_overrides
  for insert to authenticated with check (private.is_superuser());
create policy "feature_overrides_superuser_update" on public.tenant_feature_overrides
  for update to authenticated using (private.is_superuser()) with check (private.is_superuser());
create policy "feature_overrides_superuser_delete" on public.tenant_feature_overrides
  for delete to authenticated using (private.is_superuser());

-- tenant_modules
drop policy if exists "tenant_modules_superuser_write" on public.tenant_modules;
create policy "tenant_modules_superuser_insert" on public.tenant_modules
  for insert to authenticated with check (private.is_superuser());
create policy "tenant_modules_superuser_update" on public.tenant_modules
  for update to authenticated using (private.is_superuser()) with check (private.is_superuser());
create policy "tenant_modules_superuser_delete" on public.tenant_modules
  for delete to authenticated using (private.is_superuser());

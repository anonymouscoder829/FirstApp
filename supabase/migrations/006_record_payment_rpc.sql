-- ============================================================================
-- Migration 006: Atomic Record Payment RPC
--
-- Runs payment insertion, tenant activation/expiry extension, and audit log
-- entry inside a single PostgreSQL transaction (all-or-nothing) so partial
-- writes can never leave billing dates out of sync.
-- ============================================================================

create or replace function public.record_tenant_payment(
  p_tenant_id uuid,
  p_amount_inr numeric,
  p_payment_mode text,
  p_extend_days integer,
  p_period_label text,
  p_paid_at date default current_date,
  p_notes text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor_id uuid;
  v_actor_name text;
  v_actor_role text;
  v_tenant public.tenants%rowtype;
  v_base_date date;
  v_next_end date;
  v_payment public.payments%rowtype;
begin
  -- Verify caller is an active platform admin (superuser or support)
  v_actor_id := (select auth.uid());
  if v_actor_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  select p.full_name, p.role
  into v_actor_name, v_actor_role
  from public.profiles p
  where p.id = v_actor_id
    and p.active = true
  limit 1;

  if v_actor_role not in ('superuser', 'support') then
    raise exception 'Admin access required' using errcode = '42501';
  end if;

  -- Validate inputs
  if p_amount_inr is null or p_amount_inr <= 0 then
    raise exception 'Payment amount must be greater than zero' using errcode = '22023';
  end if;

  if p_extend_days is null or p_extend_days < 0 or p_extend_days > 3660 then
    raise exception 'Extension days must be between 0 and 3660' using errcode = '22023';
  end if;

  if p_payment_mode not in ('UPI', 'Bank transfer', 'Cash', 'Card', 'Other') then
    raise exception 'Invalid payment mode' using errcode = '22023';
  end if;

  -- Lock tenant row to prevent concurrent expiry miscalculation
  select *
  into v_tenant
  from public.tenants t
  where t.id = p_tenant_id
  for update;

  if not found then
    raise exception 'Tenant not found' using errcode = 'P0002';
  end if;

  v_base_date := greatest(coalesce(v_tenant.subscription_ends_on, current_date), current_date);
  v_next_end := v_base_date + p_extend_days;

  insert into public.payments (
    tenant_id,
    amount_inr,
    payment_mode,
    period_label,
    extended_until,
    paid_at,
    recorded_by,
    recorded_by_name,
    notes
  ) values (
    p_tenant_id,
    p_amount_inr,
    p_payment_mode,
    coalesce(nullif(trim(p_period_label), ''), p_extend_days::text || ' days'),
    v_next_end,
    coalesce(p_paid_at, current_date),
    v_actor_id,
    v_actor_name,
    coalesce(trim(p_notes), '')
  )
  returning * into v_payment;

  update public.tenants
  set
    status = 'active',
    trial_ends_on = null,
    subscription_ends_on = v_next_end
  where id = p_tenant_id
  returning * into v_tenant;

  insert into public.audit_log (
    actor_id,
    actor_name,
    actor_role,
    tenant_id,
    tenant_label,
    action,
    metadata
  ) values (
    v_actor_id,
    v_actor_name,
    v_actor_role,
    v_tenant.id,
    v_tenant.business_name || ' (' || v_tenant.subdomain || ')',
    'Payment recorded',
    jsonb_build_object(
      'amountInr', p_amount_inr,
      'mode', p_payment_mode,
      'periodLabel', v_payment.period_label,
      'extendedUntil', v_next_end,
      'paymentId', v_payment.id
    )
  );

  return jsonb_build_object(
    'payment', jsonb_build_object(
      'id', v_payment.id,
      'tenantId', v_payment.tenant_id,
      'businessName', v_tenant.business_name,
      'subdomain', v_tenant.subdomain,
      'amount', v_payment.amount_inr,
      'mode', v_payment.payment_mode,
      'periodLabel', v_payment.period_label,
      'extendedUntil', v_payment.extended_until,
      'paidAt', v_payment.paid_at,
      'recordedBy', v_payment.recorded_by_name,
      'notes', v_payment.notes
    ),
    'tenant', jsonb_build_object(
      'id', v_tenant.id,
      'status', v_tenant.status,
      'trialEndsOn', v_tenant.trial_ends_on,
      'subscriptionEndsOn', v_tenant.subscription_ends_on
    )
  );
end;
$$;

revoke execute on function public.record_tenant_payment(uuid, numeric, text, integer, text, date, text) from public, anon;
grant execute on function public.record_tenant_payment(uuid, numeric, text, integer, text, date, text) to authenticated;

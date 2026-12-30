-- ============================================================================
-- Migration 008: Demo Leads Enhancements (Follow-up, Assignee & Conversion)
-- ============================================================================

alter table public.demo_leads
  add column if not exists follow_up_on date,
  add column if not exists converted_tenant_id uuid references public.tenants(id) on delete set null,
  add column if not exists handled_by uuid references public.profiles(id) on delete set null,
  add column if not exists handled_by_name text not null default '';

create index if not exists idx_demo_leads_follow_up
  on public.demo_leads(status, follow_up_on)
  where follow_up_on is not null;

create index if not exists idx_demo_leads_converted_tenant_id
  on public.demo_leads(converted_tenant_id);

create index if not exists idx_demo_leads_handled_by
  on public.demo_leads(handled_by);

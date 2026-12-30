-- ============================================================================
-- Migration 009: Landing Page Assistant Sessions, Messages & Lead Source
--
-- Design goals:
--   1. Store every visitor conversation as a structured session for future
--      analytics, FAQ expansion, and optional AI upgrade (zero LLM dependency).
--   2. Link converted chat sessions directly to public.demo_leads.
--   3. Track lead source ('form' | 'chatbot') and concise chat_summary.
--   4. Strict privacy: anon has NO direct access; server API writes via
--      service_role, and only platform admins (superuser/support) can read.
-- ============================================================================

alter table public.demo_leads
  add column if not exists source text not null default 'form'
    check (source in ('form', 'chatbot')),
  add column if not exists chat_summary text not null default '';

create table if not exists public.chat_sessions (
  id uuid primary key default gen_random_uuid(),
  visitor_key text not null check (char_length(visitor_key) between 8 and 128),
  source_path text not null default '/',
  user_agent_summary text not null default '',
  lead_id uuid references public.demo_leads(id) on delete set null,
  status text not null default 'open'
    check (status in ('open', 'lead_captured', 'closed')),
  message_count integer not null default 0 check (message_count >= 0),
  unanswered_count integer not null default 0 check (unanswered_count >= 0),
  metadata jsonb not null default '{}'::jsonb,
  started_at timestamptz not null default now(),
  last_message_at timestamptz not null default now()
);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.chat_sessions(id) on delete cascade,
  sender text not null check (sender in ('user', 'assistant')),
  message_text text not null,
  intent_key text not null default '',
  was_fallback boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_chat_sessions_visitor_last
  on public.chat_sessions(visitor_key, last_message_at desc);
create index if not exists idx_chat_sessions_status_last
  on public.chat_sessions(status, last_message_at desc);
create index if not exists idx_chat_sessions_lead_id
  on public.chat_sessions(lead_id);
create index if not exists idx_chat_messages_session_created
  on public.chat_messages(session_id, created_at asc);
create index if not exists idx_chat_messages_fallback
  on public.chat_messages(was_fallback, created_at desc)
  where was_fallback = true;
create index if not exists idx_demo_leads_source
  on public.demo_leads(source, created_at desc);

-- Strict RLS: platform admins only (server API writes via service_role)
alter table public.chat_sessions enable row level security;
alter table public.chat_messages enable row level security;

create policy "chat_sessions_admin_select" on public.chat_sessions
  for select to authenticated using (private.is_admin());
create policy "chat_sessions_admin_update" on public.chat_sessions
  for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy "chat_sessions_superuser_delete" on public.chat_sessions
  for delete to authenticated using (private.is_superuser());

create policy "chat_messages_admin_select" on public.chat_messages
  for select to authenticated using (private.is_admin());
create policy "chat_messages_superuser_delete" on public.chat_messages
  for delete to authenticated using (private.is_superuser());

-- Least-privilege table grants (no anon access at all)
grant select, update, delete on public.chat_sessions to authenticated;
grant select, delete on public.chat_messages to authenticated;
grant all privileges on public.chat_sessions, public.chat_messages to service_role;

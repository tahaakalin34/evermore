-- EVERMORE community gallery schema.
-- Run in the Supabase SQL editor, then set NEXT_PUBLIC_SUPABASE_URL and
-- NEXT_PUBLIC_SUPABASE_ANON_KEY in your deployment environment.
--
-- Security model (no login):
--   * anyone may read APPROVED rows only
--   * anyone may insert, but rows are forced to status = 'pending'
--   * moderation happens in the Supabase dashboard:
--       update public.creations set status = 'approved' where id = '...';
--   * text lengths are constrained; config size is capped.

create table if not exists public.creations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  title text check (title is null or char_length(title) <= 48),
  creator_label text not null default 'Anonymous'
    check (char_length(creator_label) <= 24),
  config jsonb not null
    check (pg_column_size(config) < 8192)
);

create index if not exists creations_status_created_idx
  on public.creations (status, created_at desc);

alter table public.creations enable row level security;

-- Public reads: approved rows only.
drop policy if exists "public read approved" on public.creations;
create policy "public read approved"
  on public.creations for select
  to anon, authenticated
  using (status = 'approved');

-- Public inserts: pending only, sane field sizes.
drop policy if exists "public insert pending" on public.creations;
create policy "public insert pending"
  on public.creations for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and (title is null or char_length(title) <= 48)
    and char_length(creator_label) <= 24
    and pg_column_size(config) < 8192
  );

-- No public update / delete policies: rows cannot be edited or removed
-- through the public API. Moderate via the dashboard or a service role
-- kept strictly server-side.

-- Basic abuse mitigation beyond RLS:
--   * the client enforces a 30s submit cooldown and a honeypot field
--   * consider Supabase's built-in rate limits / a CAPTCHA on insert
--     (e.g. an edge function) if spam becomes a problem
--   * keep moderation manual: nothing is public until approved.
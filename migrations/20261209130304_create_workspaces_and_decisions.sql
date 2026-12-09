-- Decisions owned by a signed-in user, plus opt-in public read for share pages.
-- Row level security is on; the policies below are the whole access model.

create table public.decisions (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null default auth.uid(),
  question text not null,
  context text not null default '',
  options jsonb not null default '[]'::jsonb,
  outcome text not null,
  consequences text not null default '',
  owner text not null default 'Unassigned',
  decided_on date not null default current_date,
  review_on date,
  tags text[] not null default '{}',
  status text not null default 'active',
  slug text unique,
  created_at timestamptz not null default now()
);

create index decisions_owner_idx on public.decisions (owner_id);
create index decisions_created_idx on public.decisions (created_at desc);

alter table public.decisions enable row level security;

create policy "decisions_select_own" on public.decisions
  for select to authenticated
  using ((select auth.uid()) = owner_id);

create policy "decisions_insert_own" on public.decisions
  for insert to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "decisions_update_own" on public.decisions
  for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "decisions_delete_own" on public.decisions
  for delete to authenticated
  using ((select auth.uid()) = owner_id);

-- A record with a slug is readable without signing in, so a share link can open it.
create policy "decisions_read_shared" on public.decisions
  for select to anon
  using (slug is not null);

grant select, insert, update, delete on public.decisions to authenticated;
grant select on public.decisions to anon;

create extension if not exists pgcrypto;

create table if not exists public.ornaments (
  id uuid primary key default gen_random_uuid(),
  author_name text not null default 'Anonymous' check (char_length(author_name) between 1 and 40),
  x_handle text null check (x_handle is null or char_length(x_handle) <= 30),
  message text not null check (char_length(btrim(message)) between 1 and 180),
  ornament_type text not null check (ornament_type in ('red', 'blue', 'gold', 'gift', 'star', 'snowflake', 'bell')),
  created_at timestamptz not null default now()
);

create index if not exists ornaments_created_at_idx on public.ornaments (created_at desc);
create index if not exists ornaments_author_name_idx on public.ornaments (author_name);

alter table public.ornaments enable row level security;

drop policy if exists "Anyone can read ornaments" on public.ornaments;
create policy "Anyone can read ornaments" on public.ornaments for select using (true);

revoke insert, update, delete on public.ornaments from anon, authenticated;
grant select on public.ornaments to anon, authenticated;

-- Required for the frontend's INSERT realtime subscription.
alter publication supabase_realtime add table public.ornaments;

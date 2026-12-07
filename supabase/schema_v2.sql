-- Ejecutar DESPUÉS de schema.sql
create table if not exists public.memberships (
  user_id uuid primary key references auth.users(id) on delete cascade,
  valid_until timestamptz not null,
  stripe_session_id text unique,
  updated_at timestamptz not null default now()
);
alter table public.memberships enable row level security;
-- El usuario solo LEE su membresía; solo el servidor (service role) puede escribir.
create policy "ver mi membresia" on public.memberships for select using (auth.uid() = user_id);

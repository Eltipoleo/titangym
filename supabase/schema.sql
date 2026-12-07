-- Pégalo en Supabase > SQL Editor > Run
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text not null default '',
  terms_accepted boolean not null default false,
  terms_accepted_at timestamptz,
  terms_version text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
create policy "ver mi perfil" on public.profiles for select using (auth.uid() = id);
create policy "editar mi perfil" on public.profiles for update using (auth.uid() = id);

-- Al registrarse, crea el perfil y guarda la aceptación de términos
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare ok boolean := coalesce((new.raw_user_meta_data->>'terms_accepted')::boolean, false);
begin
  insert into public.profiles (id, nombre, terms_accepted, terms_accepted_at, terms_version)
  values (new.id, coalesce(new.raw_user_meta_data->>'nombre',''), ok,
          case when ok then now() end, new.raw_user_meta_data->>'terms_version');
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

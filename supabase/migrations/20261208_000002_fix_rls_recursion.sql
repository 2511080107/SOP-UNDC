-- PATCH: corregir recursión RLS en profiles/is_admin()
-- Ejecutar en Supabase SQL Editor (aunque ya hayas corrido la migración anterior).

begin;

create or replace function public.is_admin()
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_role text;
begin
  select p.role::text into v_role
  from public.profiles p
  where p.id = auth.uid();
  return coalesce(v_role = 'admin', false);
end;
$$;

grant execute on function public.is_admin() to anon, authenticated;

-- PROFILES: evitar recursión (no llamar is_admin() dentro de policies de profiles)
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_select_admin" on public.profiles;
drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_update_own_or_admin" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "profiles_update_admin" on public.profiles;

create policy "profiles_select_own"
on public.profiles for select
to authenticated
using (auth.uid() = id);

create policy "profiles_insert_own"
on public.profiles for insert
to authenticated
with check (auth.uid() = id);

create policy "profiles_update_own"
on public.profiles for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

create or replace function public.prevent_role_self_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_is_admin boolean;
begin
  if new.role is distinct from old.role then
    select exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin') into v_is_admin;
    if not coalesce(v_is_admin, false) then
      new.role := old.role;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_profiles_prevent_role_escalation on public.profiles;
create trigger trg_profiles_prevent_role_escalation
before update on public.profiles
for each row execute function public.prevent_role_self_escalation();

commit;

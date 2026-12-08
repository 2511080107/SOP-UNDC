-- Sistema Web de Gestión de Objetos Perdidos - UNDC
-- Etapa 3: esquema completo para Supabase (PostgreSQL + Auth + Storage + RLS + Realtime)
-- Ejecutar en SQL Editor de Supabase (o como migración).

begin;

create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type public.user_role as enum ('usuario', 'admin');
  end if;
  if not exists (select 1 from pg_type where typname = 'item_status') then
    create type public.item_status as enum ('perdido', 'en_custodia', 'reclamado', 'archivado', 'cancelado');
  end if;
  if not exists (select 1 from pg_type where typname = 'report_type') then
    create type public.report_type as enum ('perdido', 'encontrado');
  end if;
  if not exists (select 1 from pg_type where typname = 'contact_role') then
    create type public.contact_role as enum ('estudiante', 'docente', 'personal');
  end if;
  if not exists (select 1 from pg_type where typname = 'claimant_document_type') then
    create type public.claimant_document_type as enum ('dni', 'codigo_universitario');
  end if;
  if not exists (select 1 from pg_type where typname = 'claimant_role') then
    create type public.claimant_role as enum ('estudiante', 'docente', 'personal', 'externo');
  end if;
  if not exists (select 1 from pg_type where typname = 'notification_type') then
    create type public.notification_type as enum ('item_created', 'status_changed', 'item_claimed', 'system');
  end if;
end $$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  phone text,
  university_code text,
  dni text,
  role public.user_role not null default 'usuario',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_email_format_chk check (position('@' in email) > 1),
  constraint profiles_university_code_unique unique (university_code),
  constraint profiles_dni_unique unique (dni)
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  campus text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.lost_items (
  id uuid primary key default gen_random_uuid(),
  reported_by uuid not null references public.profiles(id) on delete restrict,
  category_id uuid not null references public.categories(id) on delete restrict,
  location_id uuid not null references public.locations(id) on delete restrict,
  title text not null,
  description text not null,
  report_type public.report_type not null default 'perdido',
  status public.item_status not null default 'perdido',
  event_date date not null,
  event_time time,
  image_path text,
  image_url text,
  contact_name text not null,
  contact_email text not null,
  contact_phone text,
  contact_university_code text,
  contact_dni text,
  contact_role public.contact_role not null,
  admin_notes text,
  claimed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint lost_items_title_len_chk check (char_length(trim(title)) >= 3),
  constraint lost_items_desc_len_chk check (char_length(trim(description)) >= 10),
  constraint lost_items_contact_email_chk check (position('@' in contact_email) > 1),
  constraint lost_items_claimed_consistency_chk check (
    (status = 'reclamado' and claimed_at is not null)
    or (status <> 'reclamado')
  )
);

create table if not exists public.claims (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.lost_items(id) on delete restrict,
  delivered_by uuid not null references public.profiles(id) on delete restrict,
  claimant_full_name text not null,
  claimant_document_type public.claimant_document_type not null,
  claimant_document_number text not null,
  claimant_phone text,
  claimant_email text,
  claimant_role public.claimant_role,
  verification_notes text,
  delivered_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint claims_claimant_name_chk check (char_length(trim(claimant_full_name)) >= 3),
  constraint claims_claimant_doc_chk check (char_length(trim(claimant_document_number)) >= 6)
);

create unique index if not exists claims_one_active_per_item_uidx
  on public.claims(item_id);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  item_id uuid references public.lost_items(id) on delete cascade,
  type public.notification_type not null,
  title text not null,
  message text not null,
  is_read boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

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

create index if not exists profiles_role_idx on public.profiles(role);
create index if not exists lost_items_status_idx on public.lost_items(status);
create index if not exists lost_items_category_idx on public.lost_items(category_id);
create index if not exists lost_items_location_idx on public.lost_items(location_id);
create index if not exists lost_items_reported_by_idx on public.lost_items(reported_by);
create index if not exists lost_items_created_at_idx on public.lost_items(created_at desc);
create index if not exists lost_items_event_date_idx on public.lost_items(event_date desc);
create index if not exists lost_items_text_trgm_idx on public.lost_items using gin ((coalesce(title,'') || ' ' || coalesce(description,'')) gin_trgm_ops);
create index if not exists claims_item_id_idx on public.claims(item_id);
create index if not exists claims_delivered_by_idx on public.claims(delivered_by);
create index if not exists claims_delivered_at_idx on public.claims(delivered_at desc);
create index if not exists notifications_recipient_read_created_idx on public.notifications(recipient_id, is_read, created_at desc);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists trg_lost_items_updated_at on public.lost_items;
create trigger trg_lost_items_updated_at
before update on public.lost_items
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(coalesce(new.email, ''), '@', 1)),
    coalesce(new.email, ''),
    'usuario'
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(excluded.full_name, public.profiles.full_name);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.handle_claim_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Solo un administrador puede registrar reclamos';
  end if;

  update public.lost_items
  set status = 'reclamado',
      claimed_at = coalesce(new.delivered_at, now()),
      updated_at = now()
  where id = new.item_id
    and status in ('perdido', 'en_custodia');

  if not found then
    raise exception 'El objeto no existe o no está disponible para reclamo';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_claims_before_insert on public.claims;
create trigger trg_claims_before_insert
before insert on public.claims
for each row execute function public.handle_claim_insert();

create or replace function public.notify_item_status_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.status is distinct from new.status then
    insert into public.notifications (recipient_id, item_id, type, title, message, metadata)
    values (
      new.reported_by,
      new.id,
      case when new.status = 'reclamado' then 'item_claimed'::public.notification_type else 'status_changed'::public.notification_type end,
      case when new.status = 'reclamado' then 'Objeto entregado' else 'Estado de reporte actualizado' end,
      case
        when new.status = 'reclamado' then 'Tu reporte "' || new.title || '" fue marcado como reclamado/entregado.'
        else 'Tu reporte "' || new.title || '" cambió de estado a ' || new.status || '.'
      end,
      jsonb_build_object('old_status', old.status, 'new_status', new.status)
    );
  end if;
  return new;
end;
$$;

drop trigger if exists trg_notify_item_status_change on public.lost_items;
create trigger trg_notify_item_status_change
after update of status on public.lost_items
for each row execute function public.notify_item_status_change();

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.locations enable row level security;
alter table public.lost_items enable row level security;
alter table public.claims enable row level security;
alter table public.notifications enable row level security;

drop policy if exists "profiles_select_own_or_admin" on public.profiles;
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles for select
to authenticated
using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
on public.profiles for insert
to authenticated
with check (auth.uid() = id);

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "categories_select_public" on public.categories;
create policy "categories_select_public"
on public.categories for select
using (is_active = true or public.is_admin());

drop policy if exists "categories_admin_write" on public.categories;
create policy "categories_admin_write"
on public.categories for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "locations_select_public" on public.locations;
create policy "locations_select_public"
on public.locations for select
using (is_active = true or public.is_admin());

drop policy if exists "locations_admin_write" on public.locations;
create policy "locations_admin_write"
on public.locations for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "lost_items_select_public_or_owner_or_admin" on public.lost_items;
create policy "lost_items_select_public_or_owner_or_admin"
on public.lost_items for select
using (
  status in ('perdido', 'en_custodia', 'reclamado')
  or reported_by = auth.uid()
  or public.is_admin()
);

drop policy if exists "lost_items_insert_authenticated_owner" on public.lost_items;
create policy "lost_items_insert_authenticated_owner"
on public.lost_items for insert
to authenticated
with check (
  reported_by = auth.uid()
  and status = 'perdido'
);

drop policy if exists "lost_items_update_owner_or_admin" on public.lost_items;
create policy "lost_items_update_owner_or_admin"
on public.lost_items for update
to authenticated
using (reported_by = auth.uid() or public.is_admin())
with check (reported_by = auth.uid() or public.is_admin());

drop policy if exists "lost_items_delete_admin" on public.lost_items;
create policy "lost_items_delete_admin"
on public.lost_items for delete
using (public.is_admin());

drop policy if exists "claims_select_admin_or_owner" on public.claims;
create policy "claims_select_admin_or_owner"
on public.claims for select
using (
  public.is_admin()
  or exists (
    select 1 from public.lost_items li
    where li.id = claims.item_id and li.reported_by = auth.uid()
  )
);

drop policy if exists "claims_insert_admin" on public.claims;
create policy "claims_insert_admin"
on public.claims for insert
to authenticated
with check (public.is_admin() and delivered_by = auth.uid());

drop policy if exists "claims_update_admin" on public.claims;
create policy "claims_update_admin"
on public.claims for update
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "notifications_select_owner" on public.notifications;
create policy "notifications_select_owner"
on public.notifications for select
using (recipient_id = auth.uid() or public.is_admin());

drop policy if exists "notifications_update_owner" on public.notifications;
create policy "notifications_update_owner"
on public.notifications for update
using (recipient_id = auth.uid() or public.is_admin())
with check (recipient_id = auth.uid() or public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'lost-items',
  'lost-items',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "lost_items_images_public_read" on storage.objects;
create policy "lost_items_images_public_read"
on storage.objects for select
using (bucket_id = 'lost-items');

drop policy if exists "lost_items_images_insert_auth" on storage.objects;
create policy "lost_items_images_insert_auth"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'lost-items'
  and (storage.foldername(name))[1] = 'items'
);

drop policy if exists "lost_items_images_update_owner_or_admin" on storage.objects;
create policy "lost_items_images_update_owner_or_admin"
on storage.objects for update
to authenticated
using (bucket_id = 'lost-items' and (owner = auth.uid() or public.is_admin()))
with check (bucket_id = 'lost-items' and (owner = auth.uid() or public.is_admin()));

drop policy if exists "lost_items_images_delete_owner_or_admin" on storage.objects;
create policy "lost_items_images_delete_owner_or_admin"
on storage.objects for delete
to authenticated
using (bucket_id = 'lost-items' and (owner = auth.uid() or public.is_admin()));

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'lost_items'
  ) then
    alter publication supabase_realtime add table public.lost_items;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table public.notifications;
  end if;
end $$;

commit;

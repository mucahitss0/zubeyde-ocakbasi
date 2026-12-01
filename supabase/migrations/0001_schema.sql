-- ZÜBEYDE OCAKBAŞI: 0001_schema.sql
create schema if not exists private;
revoke all on schema private from public;

create extension if not exists pgcrypto with schema extensions;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin')),
  created_at timestamptz not null default now()
);

create table public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  path text not null,
  alt text not null default '',
  width int not null default 0,
  height int not null default 0,
  sort_order int not null default 0,
  is_featured bool not null default false,
  created_at timestamptz not null default now()
);

create table public.site_settings (
  id int primary key default 1 check (id = 1),
  brand_name text not null default 'Zübeyde Ocakbaşı',
  slogan text not null default '',
  logo_path text null,
  favicon_path text null,
  hero_title text not null default '',
  hero_subtitle text not null default '',
  hero_image_id uuid null references public.gallery_images(id) on delete set null,
  about_short text not null default '',
  about_body text not null default '',
  contact_email text null,
  instagram_url text null,
  facebook_url text null,
  tiktok_url text null,
  google_review_url text null,
  seo_description text not null default '',
  kvkk_text text not null default '',
  updated_at timestamptz not null default now()
);

create table public.branches (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  is_primary bool not null default false,
  address text not null default '',
  district text not null default '',
  city text not null default '',
  phone text not null default '',
  whatsapp text not null default '',
  maps_embed_url text null,
  maps_link text null,
  opening_hours jsonb not null,
  reservations_enabled bool not null default true,
  slot_minutes int not null default 30 check (slot_minutes in (15, 30, 60)),
  lead_minutes int not null default 120 check (lead_minutes >= 0),
  max_days_ahead int not null default 30 check (max_days_ahead between 1 and 365),
  max_party_online int not null default 12 check (max_party_online between 1 and 50),
  last_seating_minutes int not null default 60 check (last_seating_minutes between 0 and 240),
  max_covers_per_slot int null check (max_covers_per_slot is null or max_covers_per_slot > 0),
  auto_confirm bool not null default false,
  areas text[] not null default array['Salon', 'Bahçe']::text[],
  updated_at timestamptz not null default now()
);

create unique index branches_single_primary_idx
  on public.branches (is_primary)
  where is_primary = true;

create table public.notification_settings (
  branch_id uuid primary key references public.branches(id) on delete cascade,
  recipients text[] not null default '{}'::text[] check (cardinality(recipients) <= 5),
  notify_new_reservation bool not null default true,
  notify_low_review bool not null default true,
  low_review_threshold smallint not null default 2 check (low_review_threshold between 1 and 4),
  updated_at timestamptz not null default now()
);

create table public.closed_days (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.branches(id) on delete cascade,
  day date not null,
  reason text not null default '',
  unique (branch_id, day)
);

create table public.menus (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.branches(id) on delete cascade,
  slug text not null unique,
  title text not null,
  sort_order int not null default 0,
  is_active bool not null default true,
  current_version_id uuid null,
  created_at timestamptz not null default now()
);

create table public.menu_versions (
  id uuid primary key default gen_random_uuid(),
  menu_id uuid not null references public.menus(id) on delete cascade,
  pdf_path text not null,
  page_paths text[] not null default '{}'::text[],
  page_width int not null default 1600,
  page_height int not null default 2260,
  page_count int not null check (page_count between 1 and 40),
  text_content text not null default '',
  file_size int not null default 0,
  created_by uuid null references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.menus
  add constraint menus_current_version_fk
  foreign key (current_version_id)
  references public.menu_versions(id)
  on delete set null;

create table public.restaurant_tables (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.branches(id) on delete cascade,
  code text not null unique check (code ~ '^[a-z0-9-]{2,20}$' and code <> 'menu'),
  label text not null,
  area text not null default 'Salon',
  is_active bool not null default true,
  sort_order int not null default 0
);

create table public.qr_scans (
  id bigint generated always as identity primary key,
  branch_id uuid not null references public.branches(id) on delete cascade,
  table_id uuid null references public.restaurant_tables(id) on delete set null,
  code text not null,
  client_hash text not null,
  scanned_at timestamptz not null default now()
);
create index qr_scans_scanned_at_idx on public.qr_scans (scanned_at desc);
create index qr_scans_table_id_idx on public.qr_scans (table_id);

create table public.reservations (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.branches(id) on delete cascade,
  code text not null unique,
  guest_name text not null check (char_length(guest_name) between 2 and 80),
  phone text not null check (phone ~ '^\+90[0-9]{10}$'),
  email text null,
  party_size int not null check (party_size between 1 and 50),
  reserved_at timestamptz not null,
  area text null,
  note text not null default '' check (char_length(note) <= 500),
  source text not null default 'web' check (source in ('web', 'phone', 'walk_in', 'admin')),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'rejected', 'cancelled', 'completed', 'no_show')),
  consent_kvkk bool not null,
  admin_note text not null default '',
  client_hash text null,
  confirmed_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index reservations_branch_reserved_idx on public.reservations (branch_id, reserved_at);
create index reservations_status_idx on public.reservations (status);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.branches(id) on delete cascade,
  table_id uuid null references public.restaurant_tables(id) on delete set null,
  overall smallint not null check (overall between 1 and 5),
  food smallint null check (food is null or food between 1 and 5),
  service smallint null check (service is null or service between 1 and 5),
  cleanliness smallint null check (cleanliness is null or cleanliness between 1 and 5),
  value smallint null check (value is null or value between 1 and 5),
  atmosphere smallint null check (atmosphere is null or atmosphere between 1 and 5),
  nps smallint null check (nps is null or nps between 0 and 10),
  comment text not null default '' check (char_length(comment) <= 1000),
  guest_name text null,
  contact text null,
  consent_kvkk bool not null check (consent_kvkk),
  consent_contact bool not null default false,
  status text not null default 'new' check (status in ('new', 'reviewed', 'actioned')),
  tags text[] not null default '{}'::text[],
  admin_note text not null default '',
  client_hash text not null,
  created_at timestamptz not null default now()
);
create index reviews_created_at_idx on public.reviews (created_at desc);
create index reviews_status_idx on public.reviews (status);
create index reviews_table_id_idx on public.reviews (table_id);

create table private.app_secrets (
  name text primary key,
  secret_hash text not null
);

create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

create trigger branches_set_updated_at
  before update on public.branches
  for each row execute function public.set_updated_at();

create trigger notification_settings_set_updated_at
  before update on public.notification_settings
  for each row execute function public.set_updated_at();

create trigger reservations_set_updated_at
  before update on public.reservations
  for each row execute function public.set_updated_at();

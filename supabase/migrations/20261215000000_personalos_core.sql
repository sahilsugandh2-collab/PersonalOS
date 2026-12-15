-- PersonalOS core schema. Every exposed user table is protected with ownership RLS.
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  height_cm integer check (height_cm between 80 and 250),
  weight_kg numeric(5,1) check (weight_kg between 20 and 350),
  skin_type text check (skin_type in ('dry','oily','combination','sensitive','normal','not_sure')),
  hair_type text check (hair_type in ('straight','wavy','curly','coily','fine','thick','not_sure')),
  style_preferences text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profile_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  height_cm integer check (height_cm between 80 and 250),
  weight_kg numeric(5,1) check (weight_kg between 20 and 350),
  skin_type text check (skin_type in ('dry','oily','combination','sensitive','normal','not_sure')),
  hair_type text check (hair_type in ('straight','wavy','curly','coily','fine','thick','not_sure')),
  created_at timestamptz not null default now()
);

create table if not exists public.wardrobe_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  category text not null check (category in ('Top','Bottom','Shoes','Layer','Accessory','Ethnicwear')),
  color text not null default '' check (char_length(color) <= 40),
  style text not null default 'Casual' check (char_length(style) <= 50),
  occasions text[] not null default '{}',
  image_path text check (char_length(image_path) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists wardrobe_items_user_created_idx on public.wardrobe_items(user_id, created_at desc);

create table if not exists public.saved_looks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  occasion text not null check (char_length(occasion) <= 60),
  style text not null check (char_length(style) <= 60),
  item_ids uuid[] not null default '{}',
  recommendation jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists saved_looks_user_created_idx on public.saved_looks(user_id, created_at desc);

-- Catalog records are curated by an administrator. Only actively verified items
-- are readable by signed-in users; catalog writes are never exposed to clients.
create table if not exists public.product_catalog (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 160),
  brand text check (char_length(brand) <= 100),
  category text not null check (category in ('Clothing','Footwear','Accessories','Ethnicwear')),
  color text,
  price_inr numeric(10,2) check (price_inr is null or price_inr >= 0),
  product_url text not null check (product_url ~ '^https?://'),
  image_url text check (image_url is null or image_url ~ '^https?://'),
  retailer text not null check (char_length(retailer) <= 120),
  occasions text[] not null default '{}',
  active boolean not null default true,
  verified_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists product_catalog_verified_idx on public.product_catalog(category, verified_at desc) where active;

create table if not exists public.workspace_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('routine','fitness','progress','colour','hair','skin','haircare','settings')),
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists workspace_records_user_kind_idx on public.workspace_records(user_id, kind, updated_at desc);

alter table public.profiles enable row level security;
alter table public.profile_checkins enable row level security;
alter table public.wardrobe_items enable row level security;
alter table public.saved_looks enable row level security;
alter table public.product_catalog enable row level security;
alter table public.workspace_records enable row level security;

drop policy if exists "profiles select own" on public.profiles;
create policy "profiles select own" on public.profiles for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "profiles insert own" on public.profiles;
create policy "profiles insert own" on public.profiles for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "checkins select own" on public.profile_checkins;
create policy "checkins select own" on public.profile_checkins for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "checkins insert own" on public.profile_checkins;
create policy "checkins insert own" on public.profile_checkins for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "wardrobe select own" on public.wardrobe_items;
create policy "wardrobe select own" on public.wardrobe_items for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "wardrobe insert own" on public.wardrobe_items;
create policy "wardrobe insert own" on public.wardrobe_items for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "wardrobe update own" on public.wardrobe_items;
create policy "wardrobe update own" on public.wardrobe_items for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "wardrobe delete own" on public.wardrobe_items;
create policy "wardrobe delete own" on public.wardrobe_items for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "looks select own" on public.saved_looks;
create policy "looks select own" on public.saved_looks for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "looks insert own" on public.saved_looks;
create policy "looks insert own" on public.saved_looks for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "looks delete own" on public.saved_looks;
create policy "looks delete own" on public.saved_looks for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "verified products read" on public.product_catalog;
create policy "verified products read" on public.product_catalog for select to authenticated using (active and verified_at > now() - interval '30 days');

grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert on public.profile_checkins to authenticated;
grant select, insert, update, delete on public.wardrobe_items to authenticated;
grant select, insert, delete on public.saved_looks to authenticated;
grant select on public.product_catalog to authenticated;
revoke all on public.product_catalog from anon, authenticated;
grant select on public.product_catalog to authenticated;
grant select, insert, delete on public.workspace_records to authenticated;
drop policy if exists "workspace records select own" on public.workspace_records;
create policy "workspace records select own" on public.workspace_records for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "workspace records insert own" on public.workspace_records;
create policy "workspace records insert own" on public.workspace_records for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "workspace records delete own" on public.workspace_records;
create policy "workspace records delete own" on public.workspace_records for delete to authenticated using ((select auth.uid()) = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('wardrobe', 'wardrobe', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = false, file_size_limit = 5242880, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "wardrobe images read own" on storage.objects;
create policy "wardrobe images read own" on storage.objects for select to authenticated using (bucket_id = 'wardrobe' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "wardrobe images add own" on storage.objects;
create policy "wardrobe images add own" on storage.objects for insert to authenticated with check (bucket_id = 'wardrobe' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "wardrobe images remove own" on storage.objects;
create policy "wardrobe images remove own" on storage.objects for delete to authenticated using (bucket_id = 'wardrobe' and (storage.foldername(name))[1] = (select auth.uid())::text);


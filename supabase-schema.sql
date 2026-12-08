-- ==========================================================================
--  BEAUTY BY OTHNEY — Schéma Supabase
--  Tables : products, campaigns, orders
--  Politiques RLS : lecture publique du catalogue, écriture authentifiée.
--
--  À exécuter dans l'éditeur SQL de Supabase (Database > SQL Editor).
-- ==========================================================================

create extension if not exists "pgcrypto";

-- --------------------------------------------------------------------------
--  PRODUITS
-- --------------------------------------------------------------------------
create table if not exists public.products (
  id                uuid primary key default gen_random_uuid(),
  name              text not null,
  slug              text not null unique,
  description       text not null default '',
  price_fcfa        integer not null check (price_fcfa >= 0),
  universe          text not null check (
                      universe in ('capillaire', 'accessoires', 'packaging', 'box-cadeaux')
                    ),
  images            text[] not null default '{}',
  stock             integer not null default 0 check (stock >= 0),
  is_featured       boolean not null default false,
  is_customizable   boolean not null default false,
  is_visible        boolean not null default true,
  variants          jsonb,
  care_advice       text,
  delivery_timeline text,
  created_at        timestamptz not null default now()
);

create index if not exists products_universe_idx on public.products (universe);
create index if not exists products_created_at_idx on public.products (created_at desc);

-- --------------------------------------------------------------------------
--  CAMPAGNES ÉPHÉMÈRES
-- --------------------------------------------------------------------------
create table if not exists public.campaigns (
  id              uuid primary key default gen_random_uuid(),
  title           text not null default '',
  subtitle        text not null default '',
  slug            text not null unique,
  banner_message  text not null default '',
  banner_image    text not null default '',
  discount_label  text,
  ends_at         date,
  is_active       boolean not null default false,
  product_ids     uuid[] not null default '{}',
  created_at      timestamptz not null default now()
);

create index if not exists campaigns_active_idx on public.campaigns (is_active);

-- --------------------------------------------------------------------------
--  COMMANDES
-- --------------------------------------------------------------------------
create table if not exists public.orders (
  id                uuid primary key default gen_random_uuid(),
  reference         text not null unique,
  customer_name     text not null,
  customer_phone    text not null,
  delivery_zone     text not null check (
                      delivery_zone in ('cotonou', 'abomey-calavi', 'autres-villes', 'retrait-atelier')
                    ),
  delivery_fee_fcfa integer not null default 0 check (delivery_fee_fcfa >= 0),
  items             jsonb not null default '[]'::jsonb,
  total_fcfa        integer not null default 0 check (total_fcfa >= 0),
  status            text not null default 'nouvelle' check (
                      status in ('nouvelle', 'en-preparation', 'expediee', 'annulee')
                    ),
  created_at        timestamptz not null default now()
);

create index if not exists orders_status_idx on public.orders (status);
create index if not exists orders_created_at_idx on public.orders (created_at desc);

-- --------------------------------------------------------------------------
--  ROW LEVEL SECURITY
-- --------------------------------------------------------------------------
alter table public.products  enable row level security;
alter table public.campaigns enable row level security;
alter table public.orders    enable row level security;

-- Produits : le public lit uniquement les produits visibles.
drop policy if exists "products_public_read" on public.products;
create policy "products_public_read"
  on public.products for select
  to anon, authenticated
  using (is_visible = true);

-- Produits : un administrateur authentifié gère tout le catalogue.
drop policy if exists "products_admin_all" on public.products;
create policy "products_admin_all"
  on public.products for all
  to authenticated
  using (true)
  with check (true);

-- Produits : écriture permissive (admin côté serveur / démo sans auth Supabase).
-- À restreindre en production (service role ou auth Supabase).
drop policy if exists "products_public_write" on public.products;
create policy "products_public_write"
  on public.products for all
  to anon, authenticated
  using (true)
  with check (true);

-- Campagnes : le public lit la campagne active.
drop policy if exists "campaigns_public_read" on public.campaigns;
create policy "campaigns_public_read"
  on public.campaigns for select
  to anon, authenticated
  using (is_active = true);

-- Campagnes : l'administrateur gère toutes les campagnes.
drop policy if exists "campaigns_admin_all" on public.campaigns;
create policy "campaigns_admin_all"
  on public.campaigns for all
  to authenticated
  using (true)
  with check (true);

-- Campagnes : écriture permissive (admin côté serveur / démo sans auth Supabase).
drop policy if exists "campaigns_public_write" on public.campaigns;
create policy "campaigns_public_write"
  on public.campaigns for all
  to anon, authenticated
  using (true)
  with check (true);

-- Commandes : le public peut créer une commande (checkout).
drop policy if exists "orders_public_insert" on public.orders;
create policy "orders_public_insert"
  on public.orders for insert
  to anon, authenticated
  with check (true);

-- Commandes : seul l'administrateur authentifié peut les consulter/modifier.
drop policy if exists "orders_admin_read" on public.orders;
create policy "orders_admin_read"
  on public.orders for select
  to authenticated
  using (true);

drop policy if exists "orders_admin_update" on public.orders;
create policy "orders_admin_update"
  on public.orders for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "orders_admin_delete" on public.orders;
create policy "orders_admin_delete"
  on public.orders for delete
  to authenticated
  using (true);

-- --------------------------------------------------------------------------
--  STORAGE (images produits)
-- --------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('products', 'products', true)
on conflict (id) do nothing;

drop policy if exists "products_images_public_read" on storage.objects;
create policy "products_images_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'products');

drop policy if exists "products_images_public_write" on storage.objects;
create policy "products_images_public_write"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'products');

drop policy if exists "products_images_public_update" on storage.objects;
create policy "products_images_public_update"
  on storage.objects for update
  to anon, authenticated
  using (bucket_id = 'products')
  with check (bucket_id = 'products');

drop policy if exists "products_images_public_delete" on storage.objects;
create policy "products_images_public_delete"
  on storage.objects for delete
  to anon, authenticated
  using (bucket_id = 'products');

-- --------------------------------------------------------------------------
--  DONNÉES DE DÉPART (facultatif) — campagne par défaut
-- --------------------------------------------------------------------------
insert into public.campaigns (
  title, subtitle, slug, banner_message, banner_image, discount_label, is_active
)
values (
  'Collection Capsule « Amour en Or »',
  'Saint-Valentin : coffrets et accessoires dorés pour célébrer l''amour avec éclat.',
  'amour-en-or',
  'Amour en Or — -15 % sur la collection',
  '',
  '-15% sur la collection',
  true
)
on conflict (slug) do nothing;

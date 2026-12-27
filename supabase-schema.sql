-- ==========================================================================
--  BEAUTY BY OTHNEY — Schéma Supabase (durci)
--  Tables : products, campaigns, orders
--
--  À exécuter dans l'éditeur SQL de Supabase (Database > SQL Editor).
--  Les écritures métier doivent passer par le serveur (service_role) après
--  vérification de session admin (requireAdmin()).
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

alter table public.orders add column if not exists note text;

create index if not exists orders_status_idx on public.orders (status);
create index if not exists orders_created_at_idx on public.orders (created_at desc);

-- --------------------------------------------------------------------------
--  ROW LEVEL SECURITY
-- --------------------------------------------------------------------------
alter table public.products  enable row level security;
alter table public.campaigns enable row level security;
alter table public.orders    enable row level security;

-- Nettoyage des anciennes politiques permissives (dev).
drop policy if exists "products_public_write" on public.products;
drop policy if exists "campaigns_public_write" on public.campaigns;
drop policy if exists "products_admin_all" on public.products;
drop policy if exists "campaigns_admin_all" on public.campaigns;
drop policy if exists "orders_admin_read" on public.orders;
drop policy if exists "orders_admin_update" on public.orders;
drop policy if exists "orders_admin_delete" on public.orders;

-- Produits : lecture publique des produits visibles uniquement.
drop policy if exists "products_public_read" on public.products;
create policy "products_public_read"
  on public.products for select
  to anon, authenticated
  using (is_visible = true);

-- Produits : écritures réservées au service_role (serveur après requireAdmin()).
drop policy if exists "products_service_role_write" on public.products;
create policy "products_service_role_write"
  on public.products for all
  to service_role
  using (true)
  with check (true);

-- Campagnes : lecture publique de la campagne active uniquement.
drop policy if exists "campaigns_public_read" on public.campaigns;
create policy "campaigns_public_read"
  on public.campaigns for select
  to anon, authenticated
  using (is_active = true);

-- Campagnes : écritures réservées au service_role.
drop policy if exists "campaigns_service_role_write" on public.campaigns;
create policy "campaigns_service_role_write"
  on public.campaigns for all
  to service_role
  using (true)
  with check (true);

-- Commandes : aucune écriture directe côté client (anon/authenticated).
-- Les créations passent exclusivement par createOrderAction (service_role).
drop policy if exists "orders_public_insert" on public.orders;

-- Commandes : lecture/écriture réservées au service_role.
drop policy if exists "orders_service_role_all" on public.orders;
create policy "orders_service_role_all"
  on public.orders for all
  to service_role
  using (true)
  with check (true);

-- --------------------------------------------------------------------------
--  STORAGE (images produits)
-- --------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('products', 'products', true)
on conflict (id) do nothing;

-- Nettoyage anciennes politiques permissives.
drop policy if exists "products_images_public_write" on storage.objects;
drop policy if exists "products_images_public_update" on storage.objects;
drop policy if exists "products_images_public_delete" on storage.objects;

-- Lecture publique des images du bucket produits.
drop policy if exists "products_images_public_read" on storage.objects;
create policy "products_images_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'products');

-- Écritures Storage réservées au service_role.
drop policy if exists "products_images_service_role_insert" on storage.objects;
create policy "products_images_service_role_insert"
  on storage.objects for insert
  to service_role
  with check (bucket_id = 'products');

drop policy if exists "products_images_service_role_update" on storage.objects;
create policy "products_images_service_role_update"
  on storage.objects for update
  to service_role
  using (bucket_id = 'products')
  with check (bucket_id = 'products');

drop policy if exists "products_images_service_role_delete" on storage.objects;
create policy "products_images_service_role_delete"
  on storage.objects for delete
  to service_role
  using (bucket_id = 'products');

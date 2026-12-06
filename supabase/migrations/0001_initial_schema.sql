-- JasDor initial PostgreSQL schema for Supabase.
-- Apply with: supabase db push
-- No service-role key is required by the browser. Keep it server-only.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  logo_url text,
  cover_url text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.outlets (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands(id) on delete restrict,
  slug text not null,
  name text not null,
  province text,
  city text,
  district text,
  address text not null,
  latitude double precision,
  longitude double precision,
  phone text,
  whatsapp_number text,
  opening_time time,
  closing_time time,
  opening_note text,
  photo_url text,
  gallery_urls text[] not null default '{}',
  map_url text,
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified','needs_review','verified')),
  source_note text,
  verified_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (brand_id, slug),
  check (latitude is null or latitude between -90 and 90),
  check (longitude is null or longitude between -180 and 180)
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid references public.brands(id) on delete cascade,
  name text not null,
  slug text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (brand_id, slug)
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands(id) on delete restrict,
  category_id uuid references public.categories(id) on delete set null,
  slug text not null,
  name text not null,
  description text,
  image_url text,
  price integer not null check (price >= 0),
  compare_at_price integer check (compare_at_price is null or compare_at_price >= 0),
  is_available boolean not null default true,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  source_note text,
  price_verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (brand_id, slug)
);

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  name text not null,
  price_delta integer not null default 0,
  is_available boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.product_addons (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  name text not null,
  price integer not null default 0 check (price >= 0),
  is_available boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  outlet_id uuid references public.outlets(id) on delete set null,
  customer_name text not null,
  customer_phone text,
  fulfillment_method text not null check (fulfillment_method in ('pickup','delivery')),
  delivery_address text,
  customer_note text,
  subtotal integer not null check (subtotal >= 0),
  service_fee integer not null default 0 check (service_fee >= 0),
  delivery_fee integer not null default 0 check (delivery_fee >= 0),
  total integer not null check (total >= 0),
  status text not null default 'pending'
    check (status in ('pending','confirmed','processing','ready','completed','cancelled')),
  whatsapp_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  variant_name text,
  quantity integer not null check (quantity > 0),
  unit_price integer not null check (unit_price >= 0),
  addons jsonb not null default '[]'::jsonb,
  line_total integer not null check (line_total >= 0),
  created_at timestamptz not null default now()
);

create index if not exists outlets_brand_active_idx on public.outlets (brand_id, is_active);
create index if not exists outlets_region_idx on public.outlets (province, city, district);
create index if not exists products_brand_available_idx on public.products (brand_id, is_available);
create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);

drop trigger if exists brands_set_updated_at on public.brands;
create trigger brands_set_updated_at before update on public.brands
for each row execute function public.set_updated_at();
drop trigger if exists outlets_set_updated_at on public.outlets;
create trigger outlets_set_updated_at before update on public.outlets
for each row execute function public.set_updated_at();
drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products
for each row execute function public.set_updated_at();
drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at before update on public.orders
for each row execute function public.set_updated_at();

alter table public.admin_users enable row level security;
alter table public.brands enable row level security;
alter table public.outlets enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_addons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Admin membership is managed only by a trusted project owner/service role.
create policy "Admins can read admin membership" on public.admin_users
for select to authenticated using (public.is_admin());

create policy "Public can read active brands" on public.brands
for select to anon, authenticated using (is_active or public.is_admin());
create policy "Admins manage brands" on public.brands
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Public can read active outlets" on public.outlets
for select to anon, authenticated using (is_active or public.is_admin());
create policy "Admins manage outlets" on public.outlets
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Public can read active categories" on public.categories
for select to anon, authenticated using (is_active or public.is_admin());
create policy "Admins manage categories" on public.categories
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Public can read available products" on public.products
for select to anon, authenticated using (is_available or public.is_admin());
create policy "Admins manage products" on public.products
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Public can read available variants" on public.product_variants
for select to anon, authenticated using (
  is_available or public.is_admin()
);
create policy "Admins manage variants" on public.product_variants
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Public can read available addons" on public.product_addons
for select to anon, authenticated using (
  is_available or public.is_admin()
);
create policy "Admins manage addons" on public.product_addons
for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Orders are created through server-side actions after validating the cart.
-- Do not grant public direct reads or updates.
create policy "Admins manage orders" on public.orders
for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage order items" on public.order_items
for all to authenticated using (public.is_admin()) with check (public.is_admin());

grant usage on schema public to anon, authenticated;
grant select on public.brands, public.outlets, public.categories,
  public.products, public.product_variants, public.product_addons to anon, authenticated;
grant select, insert, update, delete on public.admin_users, public.orders, public.order_items to authenticated;

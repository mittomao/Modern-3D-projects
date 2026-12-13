-- =============================================================================
-- VELA International B2C Flagship — Initial PostgreSQL Schema & RLS Policies
-- All monetary values are stored in integer minor units (cents, ISO 4217 EUR).
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. User Profiles (extends Supabase auth.users with customer / admin role)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  default_country text not null default 'IT',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Security-definer helper so RLS policies can verify admin role cleanly
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- -----------------------------------------------------------------------------
-- 2. Catalog: Products & Size/Color Variants (SKUs)
-- -----------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null,
  color text not null,
  material text not null,
  description text not null,
  base_price_cents integer not null check (base_price_cents >= 0),
  currency text not null default 'EUR',
  cutout_image_url text not null,
  rail_length text check (rail_length in ('short', 'medium', 'long')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  sku text not null unique,
  size text not null check (size in ('XS', 'S', 'M', 'L')),
  stock_qty integer not null default 0 check (stock_qty >= 0),
  price_override_cents integer check (price_override_cents is null or price_override_cents >= 0),
  created_at timestamptz not null default now(),
  unique (product_id, size)
);

-- -----------------------------------------------------------------------------
-- 3. Editorial Merchandising: Looks & The Rail
-- -----------------------------------------------------------------------------
create table if not exists public.looks (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  number text not null,
  title text not null,
  subtitle text not null,
  season text not null default 'AW26 ATELIER',
  model_cutout_url text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.look_items (
  id uuid primary key default gen_random_uuid(),
  look_id uuid not null references public.looks (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  sort_order integer not null default 0,
  unique (look_id, product_id)
);

create table if not exists public.rail_items (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade unique,
  rail_length text not null default 'medium' check (rail_length in ('short', 'medium', 'long')),
  sort_order integer not null default 0,
  is_active boolean not null default true
);

-- -----------------------------------------------------------------------------
-- 4. Commerce: Vouchers, Orders & Order Items
-- -----------------------------------------------------------------------------
create table if not exists public.vouchers (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_percent integer not null check (discount_percent > 0 and discount_percent <= 100),
  min_subtotal_cents integer not null default 0 check (min_subtotal_cents >= 0),
  is_active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  lookup_token text not null default encode(gen_random_bytes(16), 'hex'),
  user_id uuid references auth.users (id) on delete set null,
  email text not null,
  currency text not null default 'EUR',
  subtotal_cents integer not null check (subtotal_cents >= 0),
  discount_cents integer not null default 0 check (discount_cents >= 0),
  shipping_cents integer not null default 0 check (shipping_cents >= 0),
  total_cents integer not null check (total_cents >= 0),
  voucher_code text,
  status text not null default 'PENDING' check (
    status in ('PENDING', 'PAID', 'PACKING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED')
  ),
  stripe_payment_intent_id text unique,
  shipping_address jsonb not null,
  gift_note text,
  tracking_number text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  variant_id uuid references public.product_variants (id) on delete set null,
  product_name text not null,
  size text not null,
  quantity integer not null check (quantity > 0),
  unit_price_cents integer not null check (unit_price_cents >= 0),
  cutout_image_url text not null
);

-- -----------------------------------------------------------------------------
-- 5. Atomic Inventory Deduction RPC (prevents overselling under concurrency)
-- -----------------------------------------------------------------------------
create or replace function public.decrement_variant_stock(
  p_variant_id uuid,
  p_qty integer
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  updated_count integer;
begin
  if p_qty <= 0 then
    return false;
  end if;

  update public.product_variants
  set stock_qty = stock_qty - p_qty
  where id = p_variant_id
    and stock_qty >= p_qty;

  get diagnostics updated_count = row_count;
  return updated_count = 1;
end;
$$;

-- -----------------------------------------------------------------------------
-- 6. Row Level Security (RLS) — Enabled on EVERY Table
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.looks enable row level security;
alter table public.look_items enable row level security;
alter table public.rail_items enable row level security;
alter table public.vouchers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Profiles: users read/update own profile; admins manage all
create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id or public.is_admin());
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- Public read for active catalog tables; Admin full write
create policy "Public read active products"
  on public.products for select using (is_active = true or public.is_admin());
create policy "Admin manage products"
  on public.products for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read variants of active products"
  on public.product_variants for select using (
    exists (select 1 from public.products p where p.id = product_id and p.is_active = true)
    or public.is_admin()
  );
create policy "Admin manage variants"
  on public.product_variants for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read active looks"
  on public.looks for select using (is_active = true or public.is_admin());
create policy "Admin manage looks"
  on public.looks for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read look items"
  on public.look_items for select using (true);
create policy "Admin manage look items"
  on public.look_items for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read active rail items"
  on public.rail_items for select using (is_active = true or public.is_admin());
create policy "Admin manage rail items"
  on public.rail_items for all using (public.is_admin()) with check (public.is_admin());

-- Vouchers: active voucher codes readable; admin full write
create policy "Public read active vouchers"
  on public.vouchers for select using (is_active = true or public.is_admin());
create policy "Admin manage vouchers"
  on public.vouchers for all using (public.is_admin()) with check (public.is_admin());

-- Orders & Order Items: strictly owned by auth.uid() or admin (guest lookup via server service-role route)
create policy "Users read own orders"
  on public.orders for select using (auth.uid() = user_id or public.is_admin());
create policy "Admin manage orders"
  on public.orders for all using (public.is_admin()) with check (public.is_admin());

create policy "Users read own order items"
  on public.order_items for select using (
    exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin()))
  );
create policy "Admin manage order items"
  on public.order_items for all using (public.is_admin()) with check (public.is_admin());

-- Helpful indexes for catalog & storefront queries
create index if not exists idx_products_slug on public.products (slug);
create index if not exists idx_products_category on public.products (category);
create index if not exists idx_variants_product on public.product_variants (product_id);
create index if not exists idx_looks_slug on public.looks (slug);
create index if not exists idx_orders_code on public.orders (order_code);

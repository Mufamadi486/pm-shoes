-- P&M SHOES database setup. Run this in Supabase SQL Editor.
-- This creates the store tables if they do not already exist.
create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  brand text not null default 'Other',
  price numeric(10,2) not null default 0,
  image_url text,
  description text,
  sizes text[] not null default '{}',
  stock_by_size jsonb not null default '{}'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  collection_point text not null,
  items jsonb not null default '[]'::jsonb,
  total numeric(10,2) not null default 0,
  status text not null default 'Pending',
  payment_method text not null default 'EFT',
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;
alter table public.orders enable row level security;

-- Public visitors may read active products. Signed-in owner may manage all products.
drop policy if exists "Public can view active products" on public.products;
create policy "Public can view active products" on public.products
for select using (active = true or lower(coalesce(auth.jwt()->>'email','')) = 'pmshoesorders@gmail.com');

drop policy if exists "Owner can insert products" on public.products;
create policy "Owner can insert products" on public.products
for insert with check (lower(coalesce(auth.jwt()->>'email','')) = 'pmshoesorders@gmail.com');

drop policy if exists "Owner can update products" on public.products;
create policy "Owner can update products" on public.products
for update using (lower(coalesce(auth.jwt()->>'email','')) = 'pmshoesorders@gmail.com')
with check (lower(coalesce(auth.jwt()->>'email','')) = 'pmshoesorders@gmail.com');

drop policy if exists "Owner can delete products" on public.products;
create policy "Owner can delete products" on public.products
for delete using (lower(coalesce(auth.jwt()->>'email','')) = 'pmshoesorders@gmail.com');

drop policy if exists "Customers can submit orders" on public.orders;
create policy "Customers can submit orders" on public.orders
for insert with check (true);

drop policy if exists "Owner can view orders" on public.orders;
create policy "Owner can view orders" on public.orders
for select using (lower(coalesce(auth.jwt()->>'email','')) = 'pmshoesorders@gmail.com');

drop policy if exists "Owner can update orders" on public.orders;
create policy "Owner can update orders" on public.orders
for update using (lower(coalesce(auth.jwt()->>'email','')) = 'pmshoesorders@gmail.com')
with check (lower(coalesce(auth.jwt()->>'email','')) = 'pmshoesorders@gmail.com');

-- Note: this starter checkout records orders as Pending. It does not take payment
-- or deduct stock. Add a verified payment/deduction workflow before public launch.

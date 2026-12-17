-- =====================================================================
-- ST Store: database schema
-- Run this once in Supabase: Dashboard → SQL Editor → New query → Run.
-- Then run seed.sql.
--
-- Money is stored as whole numbers in fils (1 AED = 100 fils),
-- so AED 349.00 is stored as 34900. Integers avoid rounding errors.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------

-- One profile per Supabase Auth user. Holds the user's role.
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  role        text not null default 'customer'
              check (role in ('customer', 'admin')),
  created_at  timestamptz not null default now()
);

create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  description text not null default '',
  image_path  text,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

create table public.products (
  id          uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories (id) on delete restrict,
  name        text not null,
  slug        text not null unique
              check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text not null default '',
  -- Stripe's minimum charge in AED is 2.00, so a product costs at least 200 fils.
  price_fils  integer not null check (price_fils >= 200),
  images      text[] not null default '{}',
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index products_category_id_idx on public.products (category_id);

-- Stock is tracked per size (EU sizing).
create table public.product_sizes (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products (id) on delete cascade,
  size        smallint not null check (size between 30 and 50),
  stock       integer not null default 0 check (stock >= 0),
  unique (product_id, size)
);

create table public.orders (
  id                        uuid primary key default gen_random_uuid(),
  user_id                   uuid not null references public.profiles (id) on delete restrict,
  status                    text not null default 'pending'
                            check (status in ('pending', 'paid', 'shipped', 'delivered', 'cancelled')),
  total_fils                integer not null check (total_fils >= 0),
  currency                  text not null default 'aed',
  email                     text not null,
  shipping_name             text,
  shipping_address          jsonb,
  stripe_session_id         text unique,
  stripe_payment_intent_id  text,
  -- Set when a paid order could not be fully taken from stock (two
  -- people bought the last pair at the same time). The admin refunds it.
  needs_review              boolean not null default false,
  paid_at                   timestamptz,
  email_sent_at             timestamptz,
  created_at                timestamptz not null default now(),
  updated_at                timestamptz not null default now()
);

create index orders_user_id_created_at_idx on public.orders (user_id, created_at desc);

-- Each line copies the product name, size and price AT THE TIME OF
-- PURCHASE, so later edits to a product never change an old order.
create table public.order_items (
  id               uuid primary key default gen_random_uuid(),
  order_id         uuid not null references public.orders (id) on delete cascade,
  product_id       uuid references public.products (id) on delete set null,
  product_size_id  uuid references public.product_sizes (id) on delete set null,
  product_name     text not null,
  size             smallint not null,
  unit_price_fils  integer not null check (unit_price_fils >= 0),
  quantity         integer not null check (quantity between 1 and 10)
);

create index order_items_order_id_idx on public.order_items (order_id);


-- ---------------------------------------------------------------------
-- 2. Helper functions and triggers
-- ---------------------------------------------------------------------

-- Keep updated_at current on every update.
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- Create a profile for every new user. The role is NOT read from the
-- sign-up data, so every new user is always a customer.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- True when the logged-in user is an admin. Used by the RLS policies.
-- "security definer" lets it read profiles without tripping over the
-- profiles table's own RLS policies.
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

-- Called only by the Stripe webhook (server, secret key) after the
-- webhook signature has been verified.
--
-- It is safe to call twice: the UPDATE only matches an order that is
-- still 'pending'. The first call marks it paid, reduces stock and
-- returns true. Any repeat returns false and changes nothing.
create function public.mark_order_paid(
  p_order_id          uuid,
  p_session_id        text,
  p_payment_intent_id text,
  p_shipping_name     text,
  p_shipping_address  jsonb
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_item      record;
  v_out_of_stock boolean := false;
begin
  update public.orders
     set status                   = 'paid',
         paid_at                  = now(),
         stripe_payment_intent_id = p_payment_intent_id,
         shipping_name            = p_shipping_name,
         shipping_address         = p_shipping_address
   where id = p_order_id
     and stripe_session_id = p_session_id
     and status = 'pending';

  if not found then
    return false; -- already processed (or unknown order): do nothing
  end if;

  for v_item in
    select product_size_id, quantity
    from public.order_items
    where order_id = p_order_id
      and product_size_id is not null
  loop
    update public.product_sizes
       set stock = stock - v_item.quantity
     where id = v_item.product_size_id
       and stock >= v_item.quantity;

    if not found then
      -- Not enough stock left: take what is there and flag the order.
      update public.product_sizes set stock = 0 where id = v_item.product_size_id;
      v_out_of_stock := true;
    end if;
  end loop;

  if v_out_of_stock then
    update public.orders set needs_review = true where id = p_order_id;
  end if;

  return true;
end;
$$;

-- Extra guard: a logged-in user (even an admin) can never set an order to
-- 'paid' through the API. Only the server's secret key (the Stripe
-- webhook) can, via mark_order_paid above.
create function public.prevent_manual_paid()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- auth.jwt() ->> 'role' is 'authenticated' or 'anon' for requests from
  -- the website, and 'service_role' for the server's secret key.
  if new.status = 'paid'
     and old.status is distinct from 'paid'
     and coalesce(auth.jwt() ->> 'role', '') in ('authenticated', 'anon') then
    raise exception 'Only the payment webhook can mark an order as paid';
  end if;
  return new;
end;
$$;

create trigger orders_prevent_manual_paid
  before update on public.orders
  for each row execute function public.prevent_manual_paid();

-- Only the server (service_role / secret key) may call mark_order_paid.
-- Without this, any logged-in user could call it through the API.
revoke execute on function public.mark_order_paid(uuid, text, text, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.mark_order_paid(uuid, text, text, text, jsonb)
  to service_role;


-- ---------------------------------------------------------------------
-- 3. Row Level Security
-- Every table has RLS on. With RLS on, anything not allowed by a
-- policy is denied. The server's secret key bypasses RLS, and is only
-- used in server-only code (checkout and the Stripe webhook).
-- ---------------------------------------------------------------------

-- Table-level grants say WHICH operations a role may attempt at all.
-- The RLS policies below then decide WHICH ROWS it may touch.
grant select on public.categories, public.products, public.product_sizes to anon, authenticated;
grant insert, update, delete on public.categories, public.products, public.product_sizes to authenticated;
grant select on public.profiles, public.orders, public.order_items to authenticated;
grant all on all tables in schema public to service_role;

alter table public.profiles      enable row level security;
alter table public.categories    enable row level security;
alter table public.products      enable row level security;
alter table public.product_sizes enable row level security;
alter table public.orders        enable row level security;
alter table public.order_items   enable row level security;

-- profiles ------------------------------------------------------------
create policy "Users read their own profile; admins read all"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()) or public.is_admin());

create policy "Users update their own profile"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Column-level rule: users may change only their name, never their role.
revoke update on public.profiles from anon, authenticated;
grant update (full_name) on public.profiles to authenticated;

-- categories ----------------------------------------------------------
create policy "Anyone can read categories"
  on public.categories for select
  to anon, authenticated
  using (true);

create policy "Admins manage categories"
  on public.categories for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- products ------------------------------------------------------------
create policy "Anyone can read active products; admins read all"
  on public.products for select
  to anon, authenticated
  using (is_active or public.is_admin());

create policy "Admins insert products"
  on public.products for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins update products"
  on public.products for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins delete products"
  on public.products for delete
  to authenticated
  using (public.is_admin());

-- product_sizes -------------------------------------------------------
create policy "Anyone can read sizes and stock"
  on public.product_sizes for select
  to anon, authenticated
  using (true);

create policy "Admins manage sizes and stock"
  on public.product_sizes for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- orders --------------------------------------------------------------
-- No INSERT or DELETE policy: customers can never create or delete
-- orders directly. The server creates them after checking the cart.
create policy "Customers read their own orders; admins read all"
  on public.orders for select
  to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

create policy "Admins update orders"
  on public.orders for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Column-level rule: through the API, only the status can be changed.
revoke update on public.orders from anon, authenticated;
grant update (status) on public.orders to authenticated;

-- order_items ---------------------------------------------------------
create policy "Customers read items of their own orders; admins read all"
  on public.order_items for select
  to authenticated
  using (
    exists (
      select 1
      from public.orders o
      where o.id = order_id
        and (o.user_id = (select auth.uid()) or public.is_admin())
    )
  );


-- ---------------------------------------------------------------------
-- 4. Storage: product images uploaded from the admin area
-- The bucket is public, so anyone can view images by URL.
-- Only admins can upload, replace or delete.
-- ---------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "Admins upload product images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());

create policy "Admins update product images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

create policy "Admins delete product images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

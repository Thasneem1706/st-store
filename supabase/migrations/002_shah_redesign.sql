-- =====================================================================
-- Shah Footwear redesign: database changes
-- Run ONCE, after schema.sql and seed.sql:
--   Supabase Dashboard → SQL Editor → New query → paste this file → Run.
-- It only ADDS columns and tables. Existing products, orders and users
-- are kept.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Products: colour, "colour family", featured flag, fit notes
-- ---------------------------------------------------------------------
alter table public.products
  add column if not exists colour_name text,
  add column if not exists colour_hex  text check (colour_hex ~ '^#[0-9A-Fa-f]{6}$'),
  -- Products that are the same style in different colours share a
  -- style_group, so the product page can show their swatches.
  add column if not exists style_group text,
  -- Shown in "Best Sellers" on the home page (chosen by the admin).
  add column if not exists is_featured boolean not null default false,
  add column if not exists fit_notes   text not null default '';


-- ---------------------------------------------------------------------
-- 2. Orders: readable number, delivery details and fees
-- ---------------------------------------------------------------------
alter table public.orders
  -- Shown to customers as SHF-10001, SHF-10002, …
  add column if not exists order_number bigint generated always as identity (start with 10001),
  add column if not exists phone        text,
  add column if not exists address_line text,
  add column if not exists area         text,
  add column if not exists emirate      text check (emirate in
    ('Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah')),
  add column if not exists delivery_method  text not null default 'standard'
    check (delivery_method in ('standard', 'express')),
  add column if not exists delivery_fee_fils integer not null default 0 check (delivery_fee_fils >= 0),
  add column if not exists subtotal_fils     integer check (subtotal_fils >= 0);

create unique index if not exists orders_order_number_idx on public.orders (order_number);

-- The address now comes from our own checkout form. If Stripe also sends
-- one, keep ours. Same name, inputs and "safe to call twice" rule as before.
create or replace function public.mark_order_paid(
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
  v_item         record;
  v_out_of_stock boolean := false;
begin
  update public.orders
     set status                   = 'paid',
         paid_at                  = now(),
         stripe_payment_intent_id = p_payment_intent_id,
         shipping_name            = coalesce(shipping_name, nullif(p_shipping_name, '')),
         shipping_address         = coalesce(shipping_address, p_shipping_address)
   where id = p_order_id
     and stripe_session_id = p_session_id
     and status = 'pending';

  if not found then
    return false;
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

revoke execute on function public.mark_order_paid(uuid, text, text, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.mark_order_paid(uuid, text, text, text, jsonb)
  to service_role;


-- ---------------------------------------------------------------------
-- 3. Favourites: each customer's saved products
-- ---------------------------------------------------------------------
create table if not exists public.favourites (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

grant select, insert, delete on public.favourites to authenticated;
grant all on public.favourites to service_role;
alter table public.favourites enable row level security;

drop policy if exists "Users read their own favourites" on public.favourites;
create policy "Users read their own favourites"
  on public.favourites for select to authenticated
  using (user_id = (select auth.uid()));
drop policy if exists "Users add their own favourites" on public.favourites;
create policy "Users add their own favourites"
  on public.favourites for insert to authenticated
  with check (user_id = (select auth.uid()));
drop policy if exists "Users remove their own favourites" on public.favourites;
create policy "Users remove their own favourites"
  on public.favourites for delete to authenticated
  using (user_id = (select auth.uid()));


-- ---------------------------------------------------------------------
-- 4. Saved delivery addresses
-- ---------------------------------------------------------------------
create table if not exists public.addresses (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  full_name    text not null check (char_length(full_name) between 1 and 100),
  phone        text not null,
  address_line text not null check (char_length(address_line) between 3 and 200),
  area         text not null check (char_length(area) between 2 and 100),
  emirate      text not null check (emirate in
    ('Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah')),
  is_default   boolean not null default false,
  created_at   timestamptz not null default now()
);

create index if not exists addresses_user_id_idx on public.addresses (user_id);

grant select, insert, update, delete on public.addresses to authenticated;
grant all on public.addresses to service_role;
alter table public.addresses enable row level security;

drop policy if exists "Users manage their own addresses" on public.addresses;
create policy "Users manage their own addresses"
  on public.addresses for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));


-- ---------------------------------------------------------------------
-- 5. Site content: photos the admin can change (hero, banner, login)
-- ---------------------------------------------------------------------
create table if not exists public.site_content (
  key        text primary key check (key in ('hero', 'loafer_edit', 'login')),
  image_path text not null,
  alt        text not null default '',
  updated_at timestamptz not null default now()
);

grant select on public.site_content to anon, authenticated;
grant insert, update on public.site_content to authenticated;
grant all on public.site_content to service_role;
alter table public.site_content enable row level security;

drop policy if exists "Anyone can read site content" on public.site_content;
create policy "Anyone can read site content"
  on public.site_content for select to anon, authenticated
  using (true);
drop policy if exists "Admins change site content" on public.site_content;
create policy "Admins change site content"
  on public.site_content for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());


-- ---------------------------------------------------------------------
-- 6. Newsletter sign-ups
-- No policies: only the server (secret key) can add or read emails.
-- ---------------------------------------------------------------------
create table if not exists public.newsletter_subscribers (
  email      text primary key check (char_length(email) <= 254),
  created_at timestamptz not null default now()
);

grant all on public.newsletter_subscribers to service_role;
alter table public.newsletter_subscribers enable row level security;


-- ---------------------------------------------------------------------
-- 7. Demo data for the new columns (safe to run more than once)
-- ---------------------------------------------------------------------
update public.products p
   set colour_name = v.colour_name,
       colour_hex  = v.colour_hex,
       is_featured = v.is_featured,
       fit_notes   = v.fit_notes
  from (values
    ('prism-chunky-sneaker',       'Mint, orange and plum', '#E9824A', true,  'True to size. Roomy toe box; go half a size down if you are between sizes.'),
    ('dune-suede-court',           'Sand suede',            '#C8A97E', false, 'True to size with a padded collar.'),
    ('mint-canvas-classic',        'Mint green',            '#9ED3C0', false, 'True to size. Canvas softens after a few wears.'),
    ('tempo-knit-runner',          'Olive',                 '#6B7046', true,  'Snug, sock-like fit. Choose your usual running size.'),
    ('stride-mesh-trainer',        'Grey and lime',         '#8E9196', false, 'True to size with a regular width.'),
    ('aero-trail',                 'Cobalt and sand',       '#2F5BD3', false, 'True to size. Leave a thumb''s width at the toe for downhill runs.'),
    ('sorrento-perforated-loafer', 'Brown leather',         '#7A4A2A', false, 'Leather loafers stretch slightly; choose a snug fit.'),
    ('marlow-penny-loafer',        'Cognac leather',        '#9A5B2E', true,  'Leather loafers stretch slightly; choose a snug fit.'),
    ('riviera-tassel-loafer',      'Taupe suede',           '#9C8B78', false, 'True to size. Soft suede, comfortable from day one.'),
    ('ridge-chelsea-boot',         'Brown leather',         '#6B4226', true,  'True to size. Elastic panels make it easy to pull on.'),
    ('noir-zip-ankle-boot',        'Black leather',         '#1A1714', false, 'True to size with room for a thicker sock.'),
    ('harbor-cap-toe-boot',        'Waxed brown',           '#5C3A21', false, 'Runs slightly large; go half a size down for thin socks.')
  ) as v(slug, colour_name, colour_hex, is_featured, fit_notes)
 where p.slug = v.slug;

insert into public.site_content (key, image_path, alt)
values
  ('hero',        '/images/boots/boots-1.jpg',     'A pair of polished brown leather Chelsea boots'),
  ('loafer_edit', '/images/loafers/loafers-2.jpg', 'A pair of brown leather loafers on a wooden stool'),
  ('login',       '/images/boots/boots-3.jpg',     'Brown leather lace-up boots')
on conflict (key) do nothing;

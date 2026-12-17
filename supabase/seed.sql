-- =====================================================================
-- ST Store: demo data
-- Run AFTER schema.sql. Safe to run more than once: rows that already
-- exist (same slug or same product + size) are skipped.
-- Prices are in fils: 34900 = AED 349.00.
-- =====================================================================

-- 1. Categories --------------------------------------------------------
insert into public.categories (name, slug, description, image_path, sort_order)
values
  ('Sneakers',      'sneakers',      'Everyday sneakers for city days and weekends.',  '/images/sneakers/sneakers-2.jpg',          1),
  ('Running Shoes', 'running-shoes', 'Light, cushioned shoes built for the road.',      '/images/running-shoes/running-shoes-2.jpg', 2),
  ('Loafers',       'loafers',       'Slip-on leather and suede loafers.',              '/images/loafers/loafers-2.jpg',             3),
  ('Boots',         'boots',         'Chelsea, zip and lace-up boots in real leather.', '/images/boots/boots-1.jpg',                 4)
on conflict (slug) do nothing;

-- 2. Products (names are invented) --------------------------------------
insert into public.products (category_id, name, slug, description, price_fils, images)
select c.id, p.name, p.slug, p.description, p.price_fils, array[p.image]
from (
  values
    -- Sneakers
    ('sneakers', 'Prism Chunky Sneaker', 'prism-chunky-sneaker',
     'A chunky sneaker with colour-block panels in mint, orange and plum, a cushioned sole and red laces.',
     44900, '/images/sneakers/sneakers-1.jpg'),
    ('sneakers', 'Dune Suede Court', 'dune-suede-court',
     'A clean low-top in soft sand suede with a padded white collar and a classic gum sole.',
     37900, '/images/sneakers/sneakers-2.jpg'),
    ('sneakers', 'Mint Canvas Classic', 'mint-canvas-classic',
     'A light canvas low-top in mint green with a rubber toe cap. Easy to wear with anything.',
     18900, '/images/sneakers/sneakers-3.jpg'),

    -- Running Shoes
    ('running-shoes', 'Tempo Knit Runner', 'tempo-knit-runner',
     'A slip-on knit runner in olive with a sock-like fit and a soft, rocker-shaped foam sole.',
     32900, '/images/running-shoes/running-shoes-1.jpg'),
    ('running-shoes', 'Stride Mesh Trainer', 'stride-mesh-trainer',
     'A breathable open-mesh trainer in grey with a lime lining, made for daily runs.',
     39900, '/images/running-shoes/running-shoes-2.jpg'),
    ('running-shoes', 'Aero Trail', 'aero-trail',
     'A grippy, stable runner for park paths and light trails.',
     45900, '/images/running-shoes/running-shoes-3.svg'),

    -- Loafers
    ('loafers', 'Sorrento Perforated Loafer', 'sorrento-perforated-loafer',
     'A hand-burnished brown leather loafer with perforated detailing and a flexible sole.',
     52900, '/images/loafers/loafers-1.jpg'),
    ('loafers', 'Marlow Penny Loafer', 'marlow-penny-loafer',
     'A timeless penny loafer in polished cognac leather with a stacked heel.',
     59900, '/images/loafers/loafers-2.jpg'),
    ('loafers', 'Riviera Tassel Loafer', 'riviera-tassel-loafer',
     'A relaxed suede tassel loafer in taupe with a light honey sole. Made for warm evenings.',
     48900, '/images/loafers/loafers-3.jpg'),

    -- Boots
    ('boots', 'Ridge Chelsea Boot', 'ridge-chelsea-boot',
     'A polished brown leather Chelsea boot with elastic side panels and a pull tab.',
     64900, '/images/boots/boots-1.jpg'),
    ('boots', 'Noir Zip Ankle Boot', 'noir-zip-ankle-boot',
     'A sleek black leather ankle boot with twin side zips and a low block heel.',
     54900, '/images/boots/boots-2.jpg'),
    ('boots', 'Harbor Cap-Toe Boot', 'harbor-cap-toe-boot',
     'A rugged lace-up boot in waxed brown leather with a cap toe and a sturdy sole.',
     69900, '/images/boots/boots-3.jpg')
) as p(category_slug, name, slug, description, price_fils, image)
join public.categories c on c.slug = p.category_slug
on conflict (slug) do nothing;

-- 3. Sizes and stock ----------------------------------------------------
-- Every product gets EU sizes 39 to 45. The stock number (0 to 9) is
-- made from the product slug and size, so it looks random but is the
-- same every time. Some sizes get 0, which lets you test "sold out".
insert into public.product_sizes (product_id, size, stock)
select p.id, s.size, abs(hashtext(p.slug || s.size::text)) % 10
from public.products p
cross join generate_series(39, 45) as s(size)
on conflict (product_id, size) do nothing;

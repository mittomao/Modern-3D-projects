-- =============================================================================
-- VELA AW26 Atelier — Initial Seed Data (13 Products, 52 SKUs, 5 Looks, 12 Rail Items)
-- =============================================================================

insert into public.products (slug, name, category, color, material, description, base_price_cents, cutout_image_url, rail_length)
values
  ('belted-virgin-wool-overcoat', 'Belted Virgin Wool Overcoat', 'Outerwear', 'Warm Camel', '100% Virgin Wool', 'Unlined double-faced virgin wool coat with dropped shoulders and hand-finished lapels.', 68000, '/assets/garments/coat-camel.png', 'long'),
  ('water-repellent-gabardine-trench', 'Water-Repellent Gabardine Trench', 'Outerwear', 'Stone Olive', '100% Compact Cotton Gabardine', 'Storm-flap longline trench engineered with matte horn hardware and raglan sleeves.', 62000, '/assets/garments/trench-olive.png', 'long'),
  ('crisp-poplin-oversized-shirt', 'Crisp Poplin Oversized Shirt', 'Shirting', 'Chalk Ice', '100% Organic Cotton Poplin', 'Concealed placket shirt cut with generous volume and mother-of-pearl buttons.', 21000, '/assets/garments/shirt-white.png', 'short'),
  ('single-breasted-atelier-blazer', 'Single-Breasted Atelier Blazer', 'Tailoring', 'Obsidian', '100% Super 120s Wool', 'Relaxed architectural shoulder line with horn buttons and cupro satin lining.', 49000, '/assets/garments/blazer-charcoal.png', 'medium'),
  ('cibeles-bias-silk-slip-dress', 'Cibeles Bias Silk Slip Dress', 'Dresses', 'Deep Burgundy', '100% Mulberry Silk', 'Cut on the true bias for a liquid drape that skims the body effortlessly.', 46000, '/assets/garments/dress-burgundy.png', 'long'),
  ('cropped-lambskin-leather-blouson', 'Cropped Lambskin Leather Blouson', 'Outerwear', 'Espresso Black', '100% Supple Lambskin', 'Minimal collarless leather jacket with concealed zip and clean tonal stitching.', 79000, '/assets/garments/jacket-leather.png', 'short'),
  ('draped-belgian-linen-midi-dress', 'Draped Belgian Linen Midi Dress', 'Dresses', 'Warm Sand', '100% Belgian Flax Linen', 'Sun-washed architectural midi dress with sculpted waist gathers and side pockets.', 39000, '/assets/garments/dress-linen.png', 'long'),
  ('fine-gauge-cashmere-turtleneck', 'Fine-Gauge Cashmere Turtleneck', 'Knitwear', 'Warm Oatmeal', '100% Mongolian Cashmere', 'Featherlight 12-gauge knit with elongated ribbed cuffs and sculpted collar.', 34000, '/assets/garments/knit-bone.png', 'short'),
  ('pleated-wide-leg-flannel-trouser', 'Pleated Wide-Leg Flannel Trouser', 'Tailoring', 'Charcoal Melange', '96% Wool, 4% Elastane', 'High-waisted tailored trousers with deep front pleats and fluid drape.', 29500, '/assets/garments/trouser-charcoal.png', 'long'),
  ('sculpted-calfskin-atelier-tote', 'Sculpted Calfskin Atelier Tote', 'Leather Goods', 'Deep Espresso', 'Full-Grain Italian Calfskin', 'Softly structured everyday tote with tonal suede lining and concealed magnetic closure.', 52000, '/assets/garments/tote-espresso.png', 'short'),
  ('unstructured-alpaca-wrap-coat', 'Unstructured Alpaca Wrap Coat', 'Outerwear', 'Raw Ecru', '85% Suri Alpaca, 15% Virgin Wool', 'Double-faced raw ecru wrap coat with fluid shawl lapels and an elongated self-tie belt.', 74000, '/assets/garments/coat-ecru.png', 'long'),
  ('shearling-collar-suede-blouson', 'Shearling-Collar Suede Blouson', 'Outerwear', 'Tobacco Suede', '100% Italian Calf Suede & Shearling', 'Cropped architectural blouson cut from velvety tobacco suede with a tonal shearling collar.', 86000, '/assets/garments/jacket-suede.png', 'short'),
  ('architectural-melton-wool-cape', 'Architectural Melton Wool Cape', 'Outerwear', 'Slate Charcoal', '100% Heavyweight Melton Wool', 'Sculptural draped cape coat with a clean stand collar and concealed horn placket.', 64000, '/assets/garments/cape-charcoal.png', 'medium')
on conflict (slug) do nothing;

-- Seed 4 size variants (XS, S, M, L) per product with realistic stock
insert into public.product_variants (product_id, sku, size, stock_qty)
select
  p.id,
  upper(replace(left(p.slug, 14), '-', '')) || '-' || s.size,
  s.size,
  case
    when p.slug = 'cibeles-bias-silk-slip-dress' and s.size = 'XS' then 0
    when p.slug = 'cropped-lambskin-leather-blouson' and s.size = 'L' then 0
    when s.size = 'M' then 8
    when s.size = 'S' then 5
    else 3
  end
from public.products p
cross join (values ('XS'), ('S'), ('M'), ('L')) as s(size)
on conflict (product_id, size) do nothing;

-- Seed 4 Editorial Looks
insert into public.looks (slug, number, title, subtitle, season, model_cutout_url, sort_order)
values
  ('look-01', '01', 'Architectural Warmth', 'Double-faced virgin wool tailoring layered over brushed cashmere.', 'AW26 ATELIER', '/assets/looks/look-01.png', 1),
  ('look-02', '02', 'Monochrome Silhouette', 'Sharp masculine suiting softened by crisp organic cotton poplin.', 'AW26 ATELIER', '/assets/looks/look-02.png', 2),
  ('look-03', '03', 'Fluid Drapery', 'Weightless evening proportions in deep burgundy matte silk.', 'AW26 ATELIER', '/assets/looks/look-03.png', 3),
  ('look-04', '04', 'Quiet Utility', 'Relaxed studio essentials grounded in tactile natural fibres.', 'AW26 ATELIER', '/assets/looks/look-04.png', 4),
  ('look-05', '05', 'Ivory Architecture', 'Sculpted warm ivory tailoring layered over crisp poplin and fluid trousers.', 'AW26 ATELIER', '/assets/looks/look-05.png', 5)
on conflict (slug) do nothing;

-- Link Look Items
insert into public.look_items (look_id, product_id, sort_order)
select l.id, p.id, v.sort_order
from (values
  ('look-01', 'belted-virgin-wool-overcoat', 1),
  ('look-01', 'fine-gauge-cashmere-turtleneck', 2),
  ('look-01', 'pleated-wide-leg-flannel-trouser', 3),
  ('look-02', 'single-breasted-atelier-blazer', 1),
  ('look-02', 'crisp-poplin-oversized-shirt', 2),
  ('look-02', 'pleated-wide-leg-flannel-trouser', 3),
  ('look-03', 'cibeles-bias-silk-slip-dress', 1),
  ('look-03', 'cropped-lambskin-leather-blouson', 2),
  ('look-03', 'sculpted-calfskin-atelier-tote', 3),
  ('look-04', 'water-repellent-gabardine-trench', 1),
  ('look-04', 'draped-belgian-linen-midi-dress', 2),
  ('look-04', 'fine-gauge-cashmere-turtleneck', 3),
  ('look-05', 'unstructured-alpaca-wrap-coat', 1),
  ('look-05', 'crisp-poplin-oversized-shirt', 2),
  ('look-05', 'pleated-wide-leg-flannel-trouser', 3)
) as v(look_slug, prod_slug, sort_order)
join public.looks l on l.slug = v.look_slug
join public.products p on p.slug = v.prod_slug
on conflict (look_id, product_id) do nothing;

-- Seed 12 Rail Placements
insert into public.rail_items (product_id, rail_length, sort_order)
select p.id, v.rail_length, v.sort_order
from (values
  ('belted-virgin-wool-overcoat', 'long', 1),
  ('water-repellent-gabardine-trench', 'long', 2),
  ('crisp-poplin-oversized-shirt', 'short', 3),
  ('single-breasted-atelier-blazer', 'medium', 4),
  ('cibeles-bias-silk-slip-dress', 'long', 5),
  ('cropped-lambskin-leather-blouson', 'short', 6),
  ('draped-belgian-linen-midi-dress', 'long', 7),
  ('unstructured-alpaca-wrap-coat', 'long', 8),
  ('shearling-collar-suede-blouson', 'short', 9),
  ('architectural-melton-wool-cape', 'medium', 10),
  ('fine-gauge-cashmere-turtleneck', 'short', 11),
  ('pleated-wide-leg-flannel-trouser', 'long', 12)
) as v(prod_slug, rail_length, sort_order)
join public.products p on p.slug = v.prod_slug
on conflict (product_id) do nothing;

-- Seed Atelier Promo Voucher
insert into public.vouchers (code, discount_percent, min_subtotal_cents, is_active)
values ('ATELIER10', 10, 0, true)
on conflict (code) do nothing;

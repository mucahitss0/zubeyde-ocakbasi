-- ZÜBEYDE OCAKBAŞI: seed.sql
-- İdempotent başlangıç verisi. Menü, galeri, rezervasyon ve yorum seed edilmez.

insert into public.site_settings (
  id,
  brand_name,
  slogan,
  hero_title,
  hero_subtitle,
  about_short,
  about_body,
  google_review_url,
  seo_description
) values (
  1,
  'Zübeyde Ocakbaşı',
  'Közün başında, geleneğin izinde.',
  'Közün başında, sofranın kalbinde.',
  'Zırh kıyması, mevsimlik mezeler ve ağır ateşte pişen kebaplar.',
  'Zübeyde Ocakbaşı, geleneksel ocakbaşı kültürünü sıcak bir misafirperverlikle buluşturur.',
  'Zübeyde Ocakbaşı’nda her tabak odun közünün sabrıyla hazırlanır. Günlük seçilen taze etler, mevsime göre değişen mezeler ve samimi sofra düzeniyle misafirlerimizi ağırlıyoruz.',
  'https://share.google/6wjXYdQ4XXOt1Vf1k',
  'Zübeyde Ocakbaşı — Geleneksel ocakbaşı lezzetleri, güncel menü ve online rezervasyon.'
) on conflict (id) do nothing;

with inserted_branch as (
  insert into public.branches (
    slug,
    name,
    is_primary,
    maps_link,
    opening_hours,
    reservations_enabled,
    slot_minutes,
    lead_minutes,
    max_days_ahead,
    max_party_online,
    last_seating_minutes,
    auto_confirm,
    areas
  ) values (
    'merkez',
    'Zübeyde Ocakbaşı',
    true,
    'https://share.google/6wjXYdQ4XXOt1Vf1k',
    '{
      "1": {"closed": false, "open": "12:00", "close": "00:00"},
      "2": {"closed": false, "open": "12:00", "close": "00:00"},
      "3": {"closed": false, "open": "12:00", "close": "00:00"},
      "4": {"closed": false, "open": "12:00", "close": "00:00"},
      "5": {"closed": false, "open": "12:00", "close": "00:00"},
      "6": {"closed": false, "open": "12:00", "close": "00:00"},
      "7": {"closed": false, "open": "12:00", "close": "00:00"}
    }'::jsonb,
    true,
    30,
    120,
    30,
    12,
    60,
    false,
    array['Salon', 'Bahçe']::text[]
  )
  on conflict (slug) do update set name = excluded.name
  returning id
),
branch_ref as (
  select id from inserted_branch
  union all
  select id from public.branches where slug = 'merkez'
  limit 1
)
insert into public.notification_settings (branch_id, recipients, notify_new_reservation, notify_low_review, low_review_threshold)
select id, '{}'::text[], true, true, 2 from branch_ref
on conflict (branch_id) do nothing;

with branch_ref as (
  select id from public.branches where is_primary = true limit 1
)
insert into public.restaurant_tables (branch_id, code, label, area, is_active, sort_order)
select b.id, t.code, t.label, t.area, true, t.sort_order
from branch_ref b
cross join (
  values
    ('m01', 'Masa 1', 'Salon', 1),
    ('m02', 'Masa 2', 'Salon', 2),
    ('m03', 'Masa 3', 'Salon', 3),
    ('m04', 'Masa 4', 'Salon', 4),
    ('m05', 'Masa 5', 'Salon', 5),
    ('m06', 'Masa 6', 'Salon', 6),
    ('m07', 'Masa 7', 'Bahçe', 7),
    ('m08', 'Masa 8', 'Bahçe', 8),
    ('m09', 'Masa 9', 'Bahçe', 9),
    ('m10', 'Masa 10', 'Bahçe', 10)
) as t(code, label, area, sort_order)
on conflict (code) do nothing;

insert into public.menus (branch_id, slug, title, sort_order, is_active)
select id, 'ana-menu', 'Ana Menü', 1, true
from public.branches
where is_primary = true
limit 1
on conflict (slug) do nothing;

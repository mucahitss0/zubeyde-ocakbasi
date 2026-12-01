-- ZÜBEYDE OCAKBAŞI: 0006_fk_indexes.sql
create index if not exists menu_versions_created_by_idx on public.menu_versions (created_by);
create index if not exists menu_versions_menu_id_idx on public.menu_versions (menu_id);
create index if not exists menus_branch_id_idx on public.menus (branch_id);
create index if not exists menus_current_version_id_idx on public.menus (current_version_id);
create index if not exists qr_scans_branch_id_idx on public.qr_scans (branch_id);
create index if not exists restaurant_tables_branch_id_idx on public.restaurant_tables (branch_id);
create index if not exists reviews_branch_id_idx on public.reviews (branch_id);
create index if not exists site_settings_hero_image_id_idx on public.site_settings (hero_image_id);

-- ZÜBEYDE OCAKBAŞI: 0002_rls.sql

alter table public.user_roles           enable row level security;
alter table public.gallery_images       enable row level security;
alter table public.site_settings        enable row level security;
alter table public.branches             enable row level security;
alter table public.notification_settings enable row level security;
alter table public.closed_days          enable row level security;
alter table public.menus                enable row level security;
alter table public.menu_versions        enable row level security;
alter table public.restaurant_tables    enable row level security;
alter table public.qr_scans             enable row level security;
alter table public.reservations         enable row level security;
alter table public.reviews              enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Explicit table grants
revoke all on all tables in schema public from anon, authenticated;

grant select on public.site_settings, public.branches, public.closed_days,
  public.menus, public.menu_versions, public.gallery_images, public.restaurant_tables
  to anon, authenticated;

grant select on public.user_roles to authenticated;

grant insert, update, delete on public.site_settings, public.branches, public.closed_days,
  public.menus, public.menu_versions, public.gallery_images, public.restaurant_tables
  to authenticated;

grant select, insert, update, delete on public.notification_settings,
  public.reservations, public.reviews, public.qr_scans
  to authenticated;

grant usage, select on all sequences in schema public to authenticated;

-- site_settings
create policy site_settings_select on public.site_settings
  for select to anon, authenticated using (true);
create policy site_settings_admin_insert on public.site_settings
  for insert to authenticated with check (public.is_admin());
create policy site_settings_admin_update on public.site_settings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy site_settings_admin_delete on public.site_settings
  for delete to authenticated using (public.is_admin());

-- branches
create policy branches_select on public.branches
  for select to anon, authenticated using (true);
create policy branches_admin_insert on public.branches
  for insert to authenticated with check (public.is_admin());
create policy branches_admin_update on public.branches
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy branches_admin_delete on public.branches
  for delete to authenticated using (public.is_admin());

-- closed_days
create policy closed_days_select on public.closed_days
  for select to anon, authenticated using (true);
create policy closed_days_admin_insert on public.closed_days
  for insert to authenticated with check (public.is_admin());
create policy closed_days_admin_update on public.closed_days
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy closed_days_admin_delete on public.closed_days
  for delete to authenticated using (public.is_admin());

-- menus (public sees active only; admin sees all)
create policy menus_select on public.menus
  for select to anon, authenticated using (is_active or public.is_admin());
create policy menus_admin_insert on public.menus
  for insert to authenticated with check (public.is_admin());
create policy menus_admin_update on public.menus
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy menus_admin_delete on public.menus
  for delete to authenticated using (public.is_admin());

-- menu_versions (public sees versions of active menus; admin sees all)
create policy menu_versions_select on public.menu_versions
  for select to anon, authenticated using (
    public.is_admin()
    or exists (
      select 1 from public.menus m
      where m.id = menu_id and m.is_active
    )
  );
create policy menu_versions_admin_insert on public.menu_versions
  for insert to authenticated with check (public.is_admin());
create policy menu_versions_admin_update on public.menu_versions
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy menu_versions_admin_delete on public.menu_versions
  for delete to authenticated using (public.is_admin());

-- gallery_images
create policy gallery_images_select on public.gallery_images
  for select to anon, authenticated using (true);
create policy gallery_images_admin_insert on public.gallery_images
  for insert to authenticated with check (public.is_admin());
create policy gallery_images_admin_update on public.gallery_images
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy gallery_images_admin_delete on public.gallery_images
  for delete to authenticated using (public.is_admin());

-- restaurant_tables (public sees active only; admin sees all)
create policy restaurant_tables_select on public.restaurant_tables
  for select to anon, authenticated using (is_active or public.is_admin());
create policy restaurant_tables_admin_insert on public.restaurant_tables
  for insert to authenticated with check (public.is_admin());
create policy restaurant_tables_admin_update on public.restaurant_tables
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy restaurant_tables_admin_delete on public.restaurant_tables
  for delete to authenticated using (public.is_admin());

-- user_roles: read own row or admin; no client writes
create policy user_roles_select_self on public.user_roles
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

-- notification_settings: admin only
create policy notification_settings_admin_all on public.notification_settings
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- reservations: admin only (anon uses security definer RPC)
create policy reservations_admin_all on public.reservations
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- reviews: admin only (anon uses security definer RPC; never published)
create policy reviews_admin_all on public.reviews
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- qr_scans: admin only (scans logged via security definer RPC)
create policy qr_scans_admin_all on public.qr_scans
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

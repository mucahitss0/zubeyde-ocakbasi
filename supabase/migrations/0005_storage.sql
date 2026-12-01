-- ZÜBEYDE OCAKBAŞI: 0005_storage.sql

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('brand', 'brand', true, 5242880, array['image/png', 'image/webp', 'image/jpeg']),
  ('gallery', 'gallery', true, 5242880, array['image/png', 'image/webp', 'image/jpeg']),
  ('menus', 'menus', true, 20971520, array['application/pdf', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy zubeyde_storage_public_read
  on storage.objects for select
  to anon, authenticated
  using (bucket_id in ('brand', 'gallery', 'menus'));

create policy zubeyde_storage_admin_insert
  on storage.objects for insert
  to authenticated
  with check (bucket_id in ('brand', 'gallery', 'menus') and public.is_admin());

create policy zubeyde_storage_admin_update
  on storage.objects for update
  to authenticated
  using (bucket_id in ('brand', 'gallery', 'menus') and public.is_admin())
  with check (bucket_id in ('brand', 'gallery', 'menus') and public.is_admin());

create policy zubeyde_storage_admin_delete
  on storage.objects for delete
  to authenticated
  using (bucket_id in ('brand', 'gallery', 'menus') and public.is_admin());

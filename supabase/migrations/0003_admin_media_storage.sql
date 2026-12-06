-- Private admin-managed media bucket for outlet and product images.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('jasdor-media', 'jasdor-media', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "JasDor media is publicly readable" on storage.objects;
create policy "JasDor media is publicly readable"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'jasdor-media');

drop policy if exists "JasDor admins upload media" on storage.objects;
create policy "JasDor admins upload media"
on storage.objects for insert
to authenticated
with check (bucket_id = 'jasdor-media' and public.is_admin());

drop policy if exists "JasDor admins update media" on storage.objects;
create policy "JasDor admins update media"
on storage.objects for update
to authenticated
using (bucket_id = 'jasdor-media' and public.is_admin())
with check (bucket_id = 'jasdor-media' and public.is_admin());

drop policy if exists "JasDor admins delete media" on storage.objects;
create policy "JasDor admins delete media"
on storage.objects for delete
to authenticated
using (bucket_id = 'jasdor-media' and public.is_admin());

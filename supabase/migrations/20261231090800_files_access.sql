-- Who sees a file: its uploader, and whoever can see a record that uses it.
-- When another table gets a file_id, add it here and give it the check_file_link trigger.
create policy "seen through a record" on public.files as restrictive for all to authenticated
  using (
    created_by = (select auth.uid())
    or exists (select 1 from public.documents d where d.space_id = files.space_id and d.file_id = files.id)
    or exists (select 1 from public.entries e where e.space_id = files.space_id and e.file_id = files.id)
    or exists (select 1 from public.scans s where s.space_id = files.space_id and s.file_id = files.id)
  );

-- The photos and PDFs themselves, in one private bucket at <space id>/<file id>.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('files', 'files', false, 20971520,
  '{image/jpeg,image/png,image/webp,image/heic,application/pdf}');

-- Both rules look the object up in public.files, so its access rules decide.
create policy "read a file you can see" on storage.objects for select to authenticated
  using (bucket_id = 'files' and exists (select 1 from public.files f where f.path = objects.name));
-- The files row comes first, then the upload. There is no rule for replacing or
-- deleting, so an uploaded paper can't be swapped for another one.
create policy "upload your own file" on storage.objects for insert to authenticated
  with check (bucket_id = 'files' and exists (
    select 1 from public.files f
    where f.path = objects.name and f.created_by = (select auth.uid()) and f.deleted_at is null));

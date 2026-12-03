drop policy if exists "Anyone can view listing images" on storage.objects;

create policy "Admins can view listing images" on storage.objects for select to authenticated
  using (bucket_id = 'listing-images' and (select public.has_role((select auth.uid()), 'admin')));
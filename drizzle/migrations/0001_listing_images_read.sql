create policy "Anyone can view listing images" on storage.objects for select to anon, authenticated
  using (bucket_id = 'listing-images');
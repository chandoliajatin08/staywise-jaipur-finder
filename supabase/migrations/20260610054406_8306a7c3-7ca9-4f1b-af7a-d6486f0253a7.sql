
-- Storage object RLS for listing-media bucket
-- Path convention: {auth_uid}/{listing_id}/photos/... or .../video/...

CREATE POLICY "Users upload own folder"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'listing-media'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users update own folder"
ON storage.objects FOR UPDATE TO authenticated
USING (
  bucket_id = 'listing-media'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users delete own folder"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'listing-media'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Owners read own folder"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'listing-media'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

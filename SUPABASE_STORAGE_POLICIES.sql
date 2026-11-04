-- Supabase Storage policies for Avengers Holidays
-- Buckets: happyclient, gallery
-- Run in Supabase Dashboard -> SQL Editor after creating the buckets.
-- Buckets must be created as PUBLIC (read) for public image URLs to work.

-- Reset policies (idempotent) so re-running this file never fails on duplicates.
DROP POLICY IF EXISTS "Public read happyclient" ON storage.objects;
DROP POLICY IF EXISTS "Public read gallery" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated upload happyclient" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated upload gallery" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated update happyclient" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated update gallery" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated delete happyclient" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated delete gallery" ON storage.objects;

-- Allow public read of all objects in both buckets
CREATE POLICY "Public read happyclient"
ON storage.objects FOR SELECT
USING (bucket_id = 'happyclient');

CREATE POLICY "Public read gallery"
ON storage.objects FOR SELECT
USING (bucket_id = 'gallery');

-- Authenticated users (Supabase) can upload. Admin/Staff must sign in to
-- Supabase with the same email/password as Firebase (see src/supabase/auth.js).
-- For stricter authorization, create Supabase users for each admin/staff and
-- restrict by email allow-list or custom claims via a trigger.
CREATE POLICY "Authenticated upload happyclient"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'happyclient');

CREATE POLICY "Authenticated upload gallery"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'gallery');

CREATE POLICY "Authenticated update happyclient"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'happyclient');

CREATE POLICY "Authenticated update gallery"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'gallery');

CREATE POLICY "Authenticated delete happyclient"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'happyclient');

CREATE POLICY "Authenticated delete gallery"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'gallery');

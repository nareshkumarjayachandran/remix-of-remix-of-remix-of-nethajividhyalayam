CREATE TABLE public.celebration_campus_photos (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 storage_path text NOT NULL UNIQUE,
 file_name text NOT NULL DEFAULT '',
 uploaded_by uuid NOT NULL,
 used_at timestamptz,
 used_on date,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX celebration_campus_photos_queue_idx ON public.celebration_campus_photos (used_at, created_at);
GRANT SELECT, INSERT, DELETE ON public.celebration_campus_photos TO authenticated;
GRANT ALL ON public.celebration_campus_photos TO service_role;
ALTER TABLE public.celebration_campus_photos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff read campus photo queue" ON public.celebration_campus_photos FOR SELECT TO authenticated
 USING ((select public.has_role((select auth.uid()),'admin')) OR (select public.has_role((select auth.uid()),'staff')));
CREATE POLICY "Staff add campus photos" ON public.celebration_campus_photos FOR INSERT TO authenticated
 WITH CHECK (uploaded_by = (select auth.uid()) AND ((select public.has_role((select auth.uid()),'admin')) OR (select public.has_role((select auth.uid()),'staff'))));
CREATE POLICY "Staff remove campus photos" ON public.celebration_campus_photos FOR DELETE TO authenticated
 USING ((select public.has_role((select auth.uid()),'admin')) OR (select public.has_role((select auth.uid()),'staff')));
CREATE POLICY "Staff read campus photo files" ON storage.objects FOR SELECT TO authenticated
 USING (bucket_id='celebration-campus-photos' AND ((select public.has_role((select auth.uid()),'admin')) OR (select public.has_role((select auth.uid()),'staff'))));
CREATE POLICY "Staff upload campus photo files" ON storage.objects FOR INSERT TO authenticated
 WITH CHECK (bucket_id='celebration-campus-photos' AND ((select public.has_role((select auth.uid()),'admin')) OR (select public.has_role((select auth.uid()),'staff'))));
CREATE POLICY "Staff delete campus photo files" ON storage.objects FOR DELETE TO authenticated
 USING (bucket_id='celebration-campus-photos' AND ((select public.has_role((select auth.uid()),'admin')) OR (select public.has_role((select auth.uid()),'staff'))));
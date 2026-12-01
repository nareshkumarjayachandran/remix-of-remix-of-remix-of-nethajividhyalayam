CREATE TABLE public.celebration_social_deliveries (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 post_id uuid NOT NULL UNIQUE REFERENCES public.celebration_posts(id) ON DELETE CASCADE,
 requested_by uuid NOT NULL,
 platforms text[] NOT NULL,
 language text NOT NULL,
 image_path text NOT NULL,
 status text NOT NULL DEFAULT 'sending',
 message text NOT NULL DEFAULT '',
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.celebration_social_deliveries TO authenticated;
GRANT ALL ON public.celebration_social_deliveries TO service_role;
ALTER TABLE public.celebration_social_deliveries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff view social deliveries" ON public.celebration_social_deliveries FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'staff'));
CREATE POLICY "Staff upload their celebration banners" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'celebration-banners' AND (storage.foldername(name))[1] = auth.uid()::text AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'staff')));
CREATE POLICY "Staff read their celebration banners" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'celebration-banners' AND (storage.foldername(name))[1] = auth.uid()::text AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'staff')));
CREATE POLICY "Staff remove their celebration banners" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'celebration-banners' AND (storage.foldername(name))[1] = auth.uid()::text AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'staff')));
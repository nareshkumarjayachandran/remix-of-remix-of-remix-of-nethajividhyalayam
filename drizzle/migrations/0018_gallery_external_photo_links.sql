ALTER TABLE public.school_gallery_photos ADD COLUMN external_url text;
ALTER TABLE public.school_gallery_photos ALTER COLUMN storage_path SET DEFAULT '';
ALTER TABLE public.school_gallery_photos ALTER COLUMN thumbnail_path SET DEFAULT '';
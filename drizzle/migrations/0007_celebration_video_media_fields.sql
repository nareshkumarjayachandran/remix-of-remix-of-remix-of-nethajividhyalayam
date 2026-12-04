ALTER TABLE public.celebration_posts
  ADD COLUMN media_type text NOT NULL DEFAULT 'image',
  ADD COLUMN video_path text;
ALTER TABLE public.celebration_posts
  ADD CONSTRAINT celebration_posts_media_type_valid CHECK (media_type IN ('image', 'video'));
COMMENT ON COLUMN public.celebration_posts.video_path IS 'Optional private video attachment path; video publishing is not enabled by the preview-only Studio addition.';
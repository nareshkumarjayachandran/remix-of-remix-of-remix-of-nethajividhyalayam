CREATE TABLE public.celebration_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subtitle text NOT NULL DEFAULT '',
  greeting text NOT NULL DEFAULT '',
  event_date text NOT NULL DEFAULT '',
  event_time text NOT NULL DEFAULT '',
  location text NOT NULL DEFAULT 'School Campus, Kovilambakkam',
  preset_id text NOT NULL DEFAULT 'custom',
  theme_id text NOT NULL DEFAULT 'royal-gold',
  caption_en text NOT NULL DEFAULT '',
  caption_ta text NOT NULL DEFAULT '',
  show_on_home boolean NOT NULL DEFAULT true,
  show_on_events boolean NOT NULL DEFAULT true,
  is_published boolean NOT NULL DEFAULT true,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.celebration_posts TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.celebration_posts TO authenticated;
GRANT ALL ON public.celebration_posts TO service_role;

ALTER TABLE public.celebration_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published celebration posts"
  ON public.celebration_posts
  FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

CREATE POLICY "Staff and admin can view all celebration posts"
  ON public.celebration_posts
  FOR SELECT
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::app_role)
    OR public.has_role(auth.uid(), 'staff'::app_role)
  );

CREATE POLICY "Staff and admin can insert celebration posts"
  ON public.celebration_posts
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.has_role(auth.uid(), 'admin'::app_role)
    OR public.has_role(auth.uid(), 'staff'::app_role)
  );

CREATE POLICY "Staff and admin can update celebration posts"
  ON public.celebration_posts
  FOR UPDATE
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::app_role)
    OR public.has_role(auth.uid(), 'staff'::app_role)
  )
  WITH CHECK (
    public.has_role(auth.uid(), 'admin'::app_role)
    OR public.has_role(auth.uid(), 'staff'::app_role)
  );

CREATE POLICY "Staff and admin can delete celebration posts"
  ON public.celebration_posts
  FOR DELETE
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::app_role)
    OR public.has_role(auth.uid(), 'staff'::app_role)
  );
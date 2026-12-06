CREATE TABLE public.celebration_artwork_preferences (
 user_id uuid PRIMARY KEY,
 artwork_mode text NOT NULL DEFAULT 'upload' CHECK (artwork_mode IN ('upload','ai','graphic'))
);
GRANT SELECT, INSERT, UPDATE ON public.celebration_artwork_preferences TO authenticated;
GRANT ALL ON public.celebration_artwork_preferences TO service_role;
ALTER TABLE public.celebration_artwork_preferences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own artwork preference" ON public.celebration_artwork_preferences FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Create own artwork preference" ON public.celebration_artwork_preferences FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Update own artwork preference" ON public.celebration_artwork_preferences FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
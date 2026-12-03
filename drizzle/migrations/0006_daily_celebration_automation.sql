CREATE TABLE public.celebration_automation_settings (
 id boolean PRIMARY KEY DEFAULT true CHECK (id = true),
 enabled boolean NOT NULL DEFAULT false,
 categories text[] NOT NULL DEFAULT ARRAY['global','leaders','festivals','daily'],
 platforms text[] NOT NULL DEFAULT ARRAY['facebook','instagram'],
 website boolean NOT NULL DEFAULT true,
 language text NOT NULL DEFAULT 'bilingual' CHECK (language IN ('en','ta','bilingual')),
 owner_id uuid,
 pause_reason text NOT NULL DEFAULT '',
 lease_until timestamptz,
 updated_at timestamptz NOT NULL DEFAULT now(),
 CHECK (categories <@ ARRAY['global','leaders','festivals','daily']::text[] AND cardinality(categories)>0),
 CHECK (platforms <@ ARRAY['facebook','instagram']::text[])
);
GRANT SELECT, UPDATE ON public.celebration_automation_settings TO authenticated;
GRANT ALL ON public.celebration_automation_settings TO service_role;
ALTER TABLE public.celebration_automation_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff read daily settings" ON public.celebration_automation_settings FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'staff'));
CREATE POLICY "Staff update daily settings" ON public.celebration_automation_settings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'staff')) WITH CHECK (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'staff'));
INSERT INTO public.celebration_automation_settings(id) VALUES(true);
CREATE TABLE public.celebration_daily_runs (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 school_date date NOT NULL UNIQUE,
 status text NOT NULL DEFAULT 'processing',
 titles text[] NOT NULL DEFAULT '{}',
 message text NOT NULL DEFAULT '',
 post_id uuid REFERENCES public.celebration_posts(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.celebration_daily_runs TO authenticated;
GRANT ALL ON public.celebration_daily_runs TO service_role;
ALTER TABLE public.celebration_daily_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff read daily runs" ON public.celebration_daily_runs FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'staff'));
CREATE TABLE public.celebration_calendar_entries (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 occasion_date date NOT NULL,
 title text NOT NULL CHECK(length(title) BETWEEN 3 AND 100),
 category text NOT NULL CHECK(category IN ('global','leaders','festivals','daily')),
 description text NOT NULL DEFAULT '',
 source_url text NOT NULL DEFAULT '',
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.celebration_calendar_entries TO authenticated;
GRANT ALL ON public.celebration_calendar_entries TO service_role;
ALTER TABLE public.celebration_calendar_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff manage dated occasions" ON public.celebration_calendar_entries FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'staff')) WITH CHECK(public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'staff'));
CREATE INDEX celebration_calendar_date_idx ON public.celebration_calendar_entries(occasion_date);
ALTER TABLE public.celebration_posts ADD COLUMN banner_path text;
CREATE OR REPLACE FUNCTION public.acquire_celebration_daily_lease() RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE acquired boolean;
BEGIN
 UPDATE public.celebration_automation_settings SET lease_until=now()+interval '15 minutes' WHERE id=true AND (lease_until IS NULL OR lease_until<now());
 acquired := FOUND;
 RETURN acquired;
END;
$$;
REVOKE ALL ON FUNCTION public.acquire_celebration_daily_lease() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.acquire_celebration_daily_lease() TO service_role;
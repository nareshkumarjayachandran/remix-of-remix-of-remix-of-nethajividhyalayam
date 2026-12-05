ALTER TABLE public.celebration_automation_settings
  DROP CONSTRAINT IF EXISTS celebration_automation_settings_categories_check;

ALTER TABLE public.celebration_automation_settings
  ADD CONSTRAINT celebration_automation_settings_categories_check
  CHECK (
    categories <@ ARRAY['lunar'::text, 'global'::text, 'leaders'::text, 'festivals'::text, 'daily'::text]
    AND cardinality(categories) > 0
  );

ALTER TABLE public.celebration_automation_settings
  ALTER COLUMN categories
  SET DEFAULT ARRAY['lunar'::text, 'global'::text, 'leaders'::text, 'festivals'::text, 'daily'::text];

UPDATE public.celebration_automation_settings
SET categories = ARRAY['lunar'::text] || categories
WHERE 'festivals' = ANY(categories)
  AND NOT ('lunar' = ANY(categories));

ALTER TABLE public.celebration_calendar_entries
  DROP CONSTRAINT IF EXISTS celebration_calendar_entries_category_check;

ALTER TABLE public.celebration_calendar_entries
  ADD CONSTRAINT celebration_calendar_entries_category_check
  CHECK (
    category = ANY (ARRAY['lunar'::text, 'global'::text, 'leaders'::text, 'festivals'::text, 'daily'::text])
  );
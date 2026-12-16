CREATE TABLE public.translator_history (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL DEFAULT auth.uid(),
 mode text NOT NULL CHECK (mode IN ('interpreter','conversation','audio','photo','video')),
 from_language text NOT NULL CHECK (char_length(from_language) BETWEEN 2 AND 8),
 to_language text NOT NULL CHECK (char_length(to_language) BETWEEN 2 AND 8),
 source_text text NOT NULL CHECK (char_length(source_text) BETWEEN 1 AND 20000),
 target_text text NOT NULL DEFAULT '' CHECK (char_length(target_text) <= 20000),
 is_saved boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.translator_history TO authenticated;
GRANT UPDATE (is_saved, target_text) ON public.translator_history TO authenticated;
GRANT ALL ON public.translator_history TO service_role;
ALTER TABLE public.translator_history ENABLE ROW LEVEL SECURITY;
CREATE INDEX translator_history_owner_date_idx ON public.translator_history(user_id, created_at DESC, id DESC);
CREATE INDEX translator_history_expiry_idx ON public.translator_history(created_at) WHERE NOT is_saved;
CREATE POLICY "Read own recent or saved translations" ON public.translator_history FOR SELECT TO authenticated USING (user_id = (select auth.uid()) AND (is_saved OR created_at > now() - interval '3 days'));
CREATE POLICY "Create own translations" ON public.translator_history FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) AND created_at = now());
CREATE POLICY "Update own visible translations" ON public.translator_history FOR UPDATE TO authenticated USING (user_id = (select auth.uid()) AND (is_saved OR created_at > now() - interval '3 days')) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Delete own translations" ON public.translator_history FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
CREATE FUNCTION public.translator_history_created_at() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$ BEGIN NEW.created_at := now(); RETURN NEW; END; $$;
CREATE TRIGGER translator_history_timestamp BEFORE INSERT ON public.translator_history FOR EACH ROW EXECUTE FUNCTION public.translator_history_created_at();
REVOKE ALL ON FUNCTION public.translator_history_created_at() FROM PUBLIC;
SELECT cron.schedule('translator-history-expiry', '41 * * * *', $$DELETE FROM public.translator_history WHERE NOT is_saved AND created_at <= now() - interval '3 days';$$);
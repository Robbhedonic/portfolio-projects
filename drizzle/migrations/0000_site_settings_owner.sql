CREATE TABLE public.site_settings (
  user_id uuid PRIMARY KEY,
  navbar_color text,
  footer_color text,
  background_color text,
  home_image_url text,
  about_image_url text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own settings select" ON public.site_settings FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Own settings insert" ON public.site_settings FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Own settings update" ON public.site_settings FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Own settings delete" ON public.site_settings FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

CREATE OR REPLACE FUNCTION public.enforce_single_owner()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM auth.users) THEN
    RAISE EXCEPTION 'Registration is disabled';
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.enforce_single_owner() FROM public, anon, authenticated;
CREATE TRIGGER enforce_single_owner BEFORE INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.enforce_single_owner();

CREATE POLICY "Owner uploads own images" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'site-images' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Owner reads own images" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'site-images' AND (storage.foldername(name))[1] = (select auth.uid())::text);
ALTER POLICY video_categories_insert ON public.video_categories WITH CHECK ((select public.is_owner()));
ALTER POLICY video_categories_update ON public.video_categories USING ((select public.is_owner())) WITH CHECK ((select public.is_owner()));
ALTER POLICY video_categories_delete ON public.video_categories USING ((select public.is_owner()));
ALTER POLICY video_lessons_read ON public.video_lessons USING ((published AND authorized) OR (select public.is_owner()));
ALTER POLICY video_lessons_insert ON public.video_lessons WITH CHECK ((select public.is_owner()));
ALTER POLICY video_lessons_update ON public.video_lessons USING ((select public.is_owner())) WITH CHECK ((select public.is_owner()));
ALTER POLICY video_lessons_delete ON public.video_lessons USING ((select public.is_owner()));
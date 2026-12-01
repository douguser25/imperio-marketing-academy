CREATE TABLE public.video_categories (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title text NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 100),
 position integer NOT NULL DEFAULT 0,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.video_categories TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.video_categories TO authenticated;
GRANT ALL ON public.video_categories TO service_role;
ALTER TABLE public.video_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY video_categories_read ON public.video_categories FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY video_categories_insert ON public.video_categories FOR INSERT TO authenticated WITH CHECK ((select public.is_owner()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY video_categories_update ON public.video_categories FOR UPDATE TO authenticated USING ((select public.is_owner()) OR (select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.is_owner()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY video_categories_delete ON public.video_categories FOR DELETE TO authenticated USING ((select public.is_owner()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE TABLE public.video_lessons (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 category_id uuid NOT NULL REFERENCES public.video_categories(id) ON DELETE RESTRICT,
 title text NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 180),
 description text NOT NULL DEFAULT '',
 video_url text NOT NULL,
 cover_url text NOT NULL DEFAULT '',
 authorized boolean NOT NULL DEFAULT false,
 published boolean NOT NULL DEFAULT false,
 position integer NOT NULL DEFAULT 0,
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK (NOT published OR authorized),
 CHECK (video_url ~ '^https://(www\.)?(youtube\.com/watch\?v=[A-Za-z0-9_-]{11}|youtu\.be/[A-Za-z0-9_-]{11}|vimeo\.com/[0-9]+)$'),
 CHECK (cover_url = '' OR cover_url ~ '^https://')
);
GRANT SELECT ON public.video_lessons TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.video_lessons TO authenticated;
GRANT ALL ON public.video_lessons TO service_role;
ALTER TABLE public.video_lessons ENABLE ROW LEVEL SECURITY;
CREATE POLICY video_lessons_anon_read ON public.video_lessons FOR SELECT TO anon USING (published AND authorized);
CREATE POLICY video_lessons_read ON public.video_lessons FOR SELECT TO authenticated USING ((published AND authorized) OR (select public.is_owner()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY video_lessons_insert ON public.video_lessons FOR INSERT TO authenticated WITH CHECK ((select public.is_owner()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY video_lessons_update ON public.video_lessons FOR UPDATE TO authenticated USING ((select public.is_owner()) OR (select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.is_owner()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY video_lessons_delete ON public.video_lessons FOR DELETE TO authenticated USING ((select public.is_owner()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX video_lessons_category_order ON public.video_lessons(category_id, position, created_at DESC);
CREATE INDEX video_lessons_published_order ON public.video_lessons(position, created_at DESC) WHERE published AND authorized;
CREATE INDEX video_categories_order ON public.video_categories(position, created_at DESC);
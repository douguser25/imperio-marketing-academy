ALTER TABLE public.video_lessons ADD COLUMN video_path text NOT NULL DEFAULT '';

ALTER TABLE public.video_lessons DROP CONSTRAINT IF EXISTS video_lessons_video_url_check;
ALTER TABLE public.video_lessons ADD CONSTRAINT video_lessons_video_source_check CHECK (
  (
    video_path = ''
    AND video_url ~ '^https://(www\.)?(youtube\.com/watch\?v=[A-Za-z0-9_-]{11}|youtu\.be/[A-Za-z0-9_-]{11}|vimeo\.com/[0-9]+|tiktok\.com/@[A-Za-z0-9._]+/video/[0-9]+)$'
  )
  OR
  (
    video_url = ''
    AND video_path ~ '^[0-9a-f-]{36}\.(mp4|webm)$'
  )
);
CREATE INDEX video_lessons_video_path_idx ON public.video_lessons(video_path) WHERE video_path <> '';

CREATE TABLE public.video_lesson_progress (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  lesson_id uuid NOT NULL REFERENCES public.video_lessons(id) ON DELETE CASCADE,
  position_seconds integer NOT NULL DEFAULT 0 CHECK (position_seconds >= 0),
  duration_seconds integer NOT NULL DEFAULT 0 CHECK (duration_seconds >= 0),
  completed boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, lesson_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.video_lesson_progress TO authenticated;
GRANT ALL ON public.video_lesson_progress TO service_role;
ALTER TABLE public.video_lesson_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY video_progress_select_own ON public.video_lesson_progress FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY video_progress_insert_own ON public.video_lesson_progress FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY video_progress_update_own ON public.video_lesson_progress FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY video_progress_delete_own ON public.video_lesson_progress FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX video_lesson_progress_user_updated_idx ON public.video_lesson_progress(user_id, updated_at DESC);

CREATE POLICY "Published video file read" ON storage.objects FOR SELECT TO anon, authenticated USING (
  bucket_id = 'video-lessons'
  AND EXISTS (
    SELECT 1 FROM public.video_lessons
    WHERE video_path = name AND published AND authorized
  )
);
CREATE POLICY "Owner video file read" ON storage.objects FOR SELECT TO authenticated USING (
  bucket_id = 'video-lessons' AND (select public.is_owner())
);
CREATE POLICY "Owner video file upload" ON storage.objects FOR INSERT TO authenticated WITH CHECK (
  bucket_id = 'video-lessons' AND (select public.is_owner())
);
CREATE POLICY "Owner video file update" ON storage.objects FOR UPDATE TO authenticated USING (
  bucket_id = 'video-lessons' AND (select public.is_owner())
) WITH CHECK (
  bucket_id = 'video-lessons' AND (select public.is_owner())
);
CREATE POLICY "Owner video file delete" ON storage.objects FOR DELETE TO authenticated USING (
  bucket_id = 'video-lessons' AND (select public.is_owner())
);
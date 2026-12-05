CREATE INDEX video_lesson_progress_lesson_id_idx ON public.video_lesson_progress(lesson_id);

ALTER POLICY video_progress_insert_own ON public.video_lesson_progress WITH CHECK (
  user_id = (select auth.uid())
  AND EXISTS (
    SELECT 1 FROM public.video_lessons
    WHERE id = lesson_id AND published AND authorized
  )
);
ALTER POLICY video_progress_update_own ON public.video_lesson_progress
  USING (user_id = (select auth.uid()))
  WITH CHECK (
    user_id = (select auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.video_lessons
      WHERE id = lesson_id AND published AND authorized
    )
  );
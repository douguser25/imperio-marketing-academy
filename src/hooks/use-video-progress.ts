import { useCallback, useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { normalizeVideoProgress } from "@/lib/video-rules";

interface ProgressInput {
  positionSeconds: number;
  durationSeconds: number;
  completed?: boolean;
}

export function useVideoProgress(lessonId: string, enabled = true) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const queryKey = ["video-progress", user?.id, lessonId] as const;
  const pending = useRef<ProgressInput | null>(null);
  const flushing = useRef(false);
  const completed = useRef(false);
  const failed = useRef(false);

  const query = useQuery({
    queryKey,
    enabled: enabled && !!user,
    staleTime: 0,
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from("video_lesson_progress")
        .select("position_seconds, duration_seconds, completed, updated_at")
        .eq("user_id", user.id)
        .eq("lesson_id", lessonId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    completed.current = query.data?.completed ?? false;
  }, [query.data?.completed]);

  const userId = user?.id;
  const saveProgress = useCallback((input: ProgressInput) => {
    if (!userId || !enabled) return;
    const normalized = normalizeVideoProgress(input.positionSeconds, input.durationSeconds);
    completed.current = completed.current || normalized.completed || input.completed === true;
    pending.current = { ...normalized, completed: completed.current };
    if (flushing.current) return;

    flushing.current = true;
    void (async () => {
      while (pending.current) {
        const next = pending.current;
        pending.current = null;
        const values = {
          user_id: userId,
          lesson_id: lessonId,
          position_seconds: next.positionSeconds,
          duration_seconds: next.durationSeconds,
          completed: next.completed === true,
          updated_at: new Date().toISOString(),
        };
        const { error } = await supabase.from("video_lesson_progress").upsert(values);
        if (error) {
          console.error("Não foi possível salvar o progresso do vídeo", error.message);
          if (!failed.current) toast.error("Não foi possível salvar o progresso deste vídeo.");
          failed.current = true;
          break;
        }
        queryClient.setQueryData(queryKey, {
          position_seconds: values.position_seconds,
          duration_seconds: values.duration_seconds,
          completed: values.completed,
          updated_at: values.updated_at,
        });
      }
      flushing.current = false;
    })();
  }, [enabled, lessonId, queryClient, userId]);

  return {
    user,
    initialPosition: query.data?.position_seconds ?? 0,
    completed: query.data?.completed ?? false,
    isLoading: enabled && !!user && query.isPending,
    error: query.error,
    saveProgress,
  };
}

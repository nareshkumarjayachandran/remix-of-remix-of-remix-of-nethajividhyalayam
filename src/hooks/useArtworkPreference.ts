import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type ArtworkMode = "upload" | "ai" | "graphic";

export function useArtworkPreference() {
  const [userId, setUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [sessionDefault, setSessionDefault] = useState<ArtworkMode>("graphic");
  const client = useQueryClient();
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
      setAuthReady(true);
    });
    void supabase.auth.getSession().then(({ data }) => {
      setUserId(data.session?.user.id ?? null);
      setAuthReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  const preference = useQuery({
    queryKey: ["artwork-preference", userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const { data, error } = await supabase.from("celebration_artwork_preferences")
        .select("artwork_mode").eq("user_id", userId!).maybeSingle();
      if (error) throw error;
      return (data?.artwork_mode ?? "graphic") as ArtworkMode;
    },
  });
  const save = useMutation({
    mutationFn: async (mode: ArtworkMode) => {
      if (userId) {
        const { error } = await supabase.from("celebration_artwork_preferences")
          .upsert({ user_id: userId, artwork_mode: mode }, { onConflict: "user_id" });
        if (error) throw error;
      }
      return mode;
    },
    onSuccess: (mode) => {
      if (userId) {
        client.setQueryData(["artwork-preference", userId], mode);
        void client.invalidateQueries({ queryKey: ["artwork-preference", userId] });
      } else setSessionDefault(mode);
    },
  });
  return {
    defaultMode: userId ? preference.data ?? "graphic" : sessionDefault,
    ready: authReady && (!userId || !preference.isPending),
    error: preference.error,
    signedIn: Boolean(userId),
    save,
  };
}
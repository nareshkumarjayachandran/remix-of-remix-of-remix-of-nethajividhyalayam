import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

// Keep the user and readiness atomic; never expose a new user with old access.
export function useStaffPublishingAccess() {
  const [auth, setAuth] = useState<{ user: User | null; ready: boolean; failed: boolean }>({ user: null, ready: false, failed: false });
  useEffect(() => {
    let mounted = true;
    let authEventReceived = false;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventReceived = true;
      if (mounted) setAuth({ user: session?.user ?? null, ready: true, failed: false });
    });
    void supabase.auth.getSession().then(({ data, error }) => {
      if (mounted && !authEventReceived) setAuth({ user: data.session?.user ?? null, ready: true, failed: Boolean(error) });
    }).catch(() => {
      if (mounted && !authEventReceived) setAuth({ user: null, ready: true, failed: true });
    });
    return () => { mounted = false; data.subscription.unsubscribe(); };
  }, []);

  const roles = useQuery({
    queryKey: ["staff-publishing-access", auth.user?.id],
    enabled: auth.ready && Boolean(auth.user),
    staleTime: 0,
    retry: false,
    queryFn: async () => {
      const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", auth.user!.id);
      if (error) throw error;
      return data?.some(row => row.role === "admin" || row.role === "staff") ?? false;
    },
  });
  // Background rechecks must not hide an already verified user's panels.
  // A new user's query is still pending, and errors/revoked roles fail closed below.
  const checking = !auth.ready || Boolean(auth.user && roles.isPending);
  return {
    user: auth.user,
    checking,
    isStaff: Boolean(auth.user) && !checking && !roles.isError && roles.data === true,
    error: auth.failed || Boolean(auth.user && roles.isError),
  };
}
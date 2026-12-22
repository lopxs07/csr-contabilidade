import { useCallback, useEffect, useState } from "react";

import { supabase } from "@/integrations/supabase/client";

export type AdminSessionStatus = "loading" | "signedOut" | "unauthorized" | "authorized";

export function useAdminSession() {
  const [state, setState] = useState<{ status: AdminSessionStatus; email: string }>({
    status: "loading",
    email: "",
  });

  const refresh = useCallback(async () => {
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      setState({ status: "signedOut", email: "" });
      return;
    }

    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      setState({ status: "signedOut", email: "" });
      return;
    }

    const { data: isAdmin, error: roleError } = await supabase.rpc("has_role", {
      _user_id: userData.user.id,
      _role: "admin",
    });

    setState({
      status: !roleError && isAdmin ? "authorized" : "unauthorized",
      email: userData.user.email ?? "",
    });
  }, []);

  useEffect(() => {
    void refresh();
    const { data } = supabase.auth.onAuthStateChange(() => {
      window.setTimeout(() => void refresh(), 0);
    });
    return () => data.subscription.unsubscribe();
  }, [refresh]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setState({ status: "signedOut", email: "" });
  }, []);

  return { ...state, refresh, signOut };
}

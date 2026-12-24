import { useCallback, useEffect, useState } from "react";

import { getConnectionStatus } from "@/lib/site.functions";
import { configureProvider, supabase } from "@/lib/provider-client";

export type AdminSessionStatus = "loading" | "signedOut" | "unauthorized" | "authorized";

export function useAdminSession() {
  const [state, setState] = useState<{ status: AdminSessionStatus; email: string }>({
    status: "loading",
    email: "",
  });

  const refresh = useCallback(async () => {
    const config = await getConnectionStatus();
    if (!config.configured) { setState({ status: "signedOut", email: "" }); return; }
    configureProvider(config.url, config.publishableKey);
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
    let unsubscribe = () => {};
    void getConnectionStatus().then(config => { if (!config.configured) return;
    configureProvider(config.url, config.publishableKey);
    const { data } = supabase.auth.onAuthStateChange(() => {
      window.setTimeout(() => void refresh(), 0);
    });
    unsubscribe = () => data.subscription.unsubscribe();
    });
    return () => unsubscribe();
  }, [refresh]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setState({ status: "signedOut", email: "" });
  }, []);

  return { ...state, refresh, signOut };
}

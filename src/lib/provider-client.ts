import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | undefined;

export function configureProvider(url: string, publishableKey: string) {
  if (!client && url && publishableKey) client = createClient(url, publishableKey);
  return client;
}

export function configuredProvider() {
  return client;
}

export const supabase = new Proxy({} as SupabaseClient, {
  get(_, prop) {
    if (!client) throw new Error("A conexão da CSR ainda não está configurada.");
    return Reflect.get(client, prop);
  },
});

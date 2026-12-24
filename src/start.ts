import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { configuredProvider } from "@/lib/provider-client";

// Public pages remain reachable while the imported provider is being configured.
// Protected handlers still verify both the bearer token and the administrator role.
const attachConfiguredAuth = createMiddleware({ type: "function" }).client(async ({ next }) => {
  const client = configuredProvider();
  if (!client) return next();
  const { data } = await client.auth.getSession();
  const token = data.session?.access_token;
  return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
});

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    // Alias user-managed provider credentials; the platform reserves SUPABASE_* names.
    for (const name of ["URL", "PUBLISHABLE_KEY", "SERVICE_ROLE_KEY"] as const) {
      const external = process.env[`CSR_SUPABASE_${name}`];
      if (external) process.env[`SUPABASE_${name}`] = external;
    }
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

// Start installs this automatically when src/start.ts is absent; defining the
// file opts out, so re-add it explicitly to keep server functions protected
// from cross-site requests.
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

// requestMiddleware runs on every request; functionMiddleware only on server functions, where
// client sendContext is unvalidated input. Append to these arrays, never replace them.
// Enabling Lovable Cloud adds functionMiddleware: [attachSupabaseAuth], the bearer token that
// requireSupabaseAuth server functions need. Add it by hand only if Lovable Cloud or a
// user-managed Supabase project is connected, no middleware here sets Authorization, and the
// project did not intentionally replace it.
export const startInstance = createStart(() => ({
  functionMiddleware: [attachConfiguredAuth],
  requestMiddleware: [errorMiddleware, csrfMiddleware],
}));

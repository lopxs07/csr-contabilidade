import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import appCss from "../styles.css?url";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";

function NotFoundComponent() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="max-w-lg text-center">
        <p className="eyebrow justify-center">Erro 404</p>
        <h1 className="display-title mt-6 text-4xl sm:text-5xl">Página não encontrada</h1>
        <p className="mt-6 leading-7 text-muted-foreground">
          O endereço que você tentou acessar não existe ou foi movido.
        </p>
        <Link to="/" className="mt-8 inline-flex bg-primary px-6 py-3 text-sm font-bold text-primary-foreground">
          Voltar ao início
        </Link>
      </div>
    </main>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="max-w-lg text-center">
        <p className="eyebrow justify-center">Algo não saiu como esperado</p>
        <h1 className="display-title mt-6 text-4xl">Não foi possível carregar esta página</h1>
        <p className="mt-6 leading-7 text-muted-foreground">Tente novamente ou volte à página inicial.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              void router.invalidate();
              reset();
            }}
            className="bg-primary px-6 py-3 text-sm font-bold text-primary-foreground"
          >
            Tentar novamente
          </button>
          <Link to="/" className="border border-border px-6 py-3 text-sm font-bold">
            Voltar ao início
          </Link>
        </div>
      </div>
    </main>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "CSR Contabilidade" },
      {
        name: "description",
        content: "Soluções contábeis com experiência, proximidade e clareza para empresas e pessoas.",
      },
      { property: "og:title", content: "CSR Contabilidade" },
      {
        property: "og:description",
        content: "Soluções contábeis com experiência, proximidade e clareza para empresas e pessoas.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@500;600;700;800&display=swap",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: 'try{if(localStorage.getItem("csr-theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}',
          }}
        />
        <HeadContent />
      </head>
      <body>
        {children}
        <Toaster richColors position="top-right" />
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider><Outlet /></ThemeProvider>
    </QueryClientProvider>
  );
}

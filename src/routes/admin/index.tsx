import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LoaderCircle, ShieldX } from "lucide-react";
import { useEffect } from "react";
import { z } from "zod";

import { AdminDashboard } from "@/components/admin-dashboard";
import { Button } from "@/components/ui/button";
import { useAdminSession } from "@/hooks/use-admin-session";
import { pageHead } from "@/lib/content";

const searchSchema = z.object({
  tab: z.string().default("visao-geral").catch("visao-geral"),
  page: z.number().default(1).catch(1),
});

export const Route = createFileRoute("/admin/")({
  validateSearch: searchSchema,
  head: () => ({
    ...pageHead("Painel administrativo", "Gestão de serviços, artigos, categorias, solicitações e configurações da CSR Contabilidade."),
    meta: [
      ...pageHead("Painel administrativo", "Gestão administrativa da CSR Contabilidade.").meta,
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const session = useAdminSession();
  const navigate = useNavigate();

  useEffect(() => {
    if (session.status === "signedOut") {
      void navigate({ to: "/admin/login", replace: true });
    }
  }, [navigate, session.status]);

  if (session.status === "loading" || session.status === "signedOut") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-graphite text-primary-foreground" role="status">
        <div className="text-center"><LoaderCircle className="mx-auto size-7 animate-spin text-primary-foreground/60" /><p className="mt-5 text-sm text-primary-foreground/60">Verificando permissões...</p></div>
      </main>
    );
  }

  if (session.status === "unauthorized") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-paper px-6">
        <div className="max-w-md text-center">
          <ShieldX className="mx-auto size-9" strokeWidth={1.5} />
          <p className="eyebrow mt-8 justify-center text-muted-foreground">Acesso restrito</p>
          <h1 className="display-title mt-6 text-3xl">Esta conta não é administradora.</h1>
          <p className="mt-5 text-sm leading-6 text-muted-foreground">O painel e seus dados permanecem protegidos. Entre com uma conta autorizada.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button onClick={() => void session.signOut().then(() => navigate({ to: "/admin/login" }))}>Trocar de conta</Button>
            <Link to="/" className="inline-flex items-center border border-border px-4 py-2 text-sm font-bold">Voltar ao site</Link>
          </div>
        </div>
      </main>
    );
  }

  return <AdminDashboard email={session.email} onSignOut={session.signOut} />;
}

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, LockKeyhole, ShieldCheck, ShieldX } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { images } from "@/lib/images";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAdminSession } from "@/hooks/use-admin-session";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/content";

export const Route = createFileRoute("/admin/login")({
  head: () => ({
    ...pageHead("Acesso administrativo", "Acesso restrito à gestão do conteúdo e das solicitações da CSR Contabilidade."),
    meta: [
      ...pageHead("Acesso administrativo", "Acesso restrito à gestão do conteúdo e das solicitações da CSR Contabilidade.").meta,
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const session = useAdminSession();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (session.status === "authorized") {
      void navigate({ to: "/admin", replace: true });
    }
  }, [navigate, session.status]);

  async function handleLogin(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setNotice(null);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) {
      setNotice("E-mail ou senha inválidos. Confira os dados e tente novamente.");
      return;
    }
    await session.refresh();
  }

  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[0.9fr_1.1fr]">
      <section className="relative hidden overflow-hidden institutional-surface bg-graphite p-12 text-on-dark lg:flex lg:flex-col lg:justify-between">
        <Link to="/" aria-label="Voltar ao site da CSR Contabilidade" className="w-fit">
          <img src={images.logo} alt="CSR Contabilidade" className="h-16 w-auto max-w-52 object-contain invert" />
        </Link>
        <div className="max-w-lg">
          <p className="eyebrow text-on-dark/65">Gestão CSR</p>
          <h1 className="display-title mt-7 text-4xl">Conteúdo e relacionamento em um só lugar.</h1>
          <p className="mt-7 max-w-md text-sm leading-7 text-on-dark/70">
            Um ambiente reservado para manter a presença digital da CSR atualizada e acompanhar cada nova solicitação.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs uppercase tracking-[0.16em] text-on-dark/65">
          <ShieldCheck className="size-4" /> Acesso protegido por autenticação e permissão
        </div>
      </section>

      <section className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-10 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" /> Voltar ao site
          </Link>

          {session.status === "loading" || session.status === "authorized" ? (
            <div className="py-20 text-center" role="status">
              <LockKeyhole className="mx-auto size-7 animate-pulse text-muted-foreground" />
              <p className="mt-5 text-sm text-muted-foreground">Verificando acesso...</p>
            </div>
          ) : session.status === "unauthorized" ? (
            <div>
              <div className="flex size-12 items-center justify-center rounded-lg institutional-surface bg-graphite text-primary-foreground">
                <ShieldX className="size-5" aria-hidden="true" />
              </div>
              <h2 className="display-title mt-6 text-3xl">Conta sem permissão.</h2>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                A conta <strong className="text-foreground">{session.email}</strong> está autenticada, mas não é
                administradora. O acesso é concedido pelo responsável técnico diretamente no banco de dados.
              </p>
              <Button className="mt-7 h-12 w-full" onClick={() => void session.signOut()}>
                Entrar com outra conta
              </Button>
            </div>
          ) : (
            <>
              <p className="eyebrow text-muted-foreground">Área restrita</p>
              <h2 className="display-title mt-5 text-3xl">Bem-vindo de volta.</h2>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                Entre com a conta autorizada para acessar o painel.
              </p>

              <form onSubmit={handleLogin} className="mt-7 space-y-5">
                <div className="grid gap-2">
                  <Label htmlFor="admin-email">E-mail</Label>
                  <Input id="admin-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} className="h-12" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="admin-password">Senha</Label>
                  <Input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="h-12" />
                </div>
                {notice ? (
                  <p role="alert" className="rounded-lg border border-destructive/30 p-4 text-sm leading-6 text-destructive">
                    {notice}
                  </p>
                ) : null}
                <Button type="submit" disabled={busy} className="h-12 w-full text-sm font-semibold">
                  {busy ? "Aguarde..." : "Entrar no painel"}
                  {!busy ? <ArrowRight className="size-4" aria-hidden="true" /> : null}
                </Button>
              </form>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

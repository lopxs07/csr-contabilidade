import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, LockKeyhole, ShieldCheck, ShieldX } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { ThemeToggle } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAdminSession } from "@/hooks/use-admin-session";
import { pageHead } from "@/lib/content";
import { BrandLogo } from "@/components/brand-logo";
import { configureProvider, supabase } from "@/lib/provider-client";
import { getConnectionStatus } from "@/lib/site.functions";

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

function LoginBrand({ onDark = false }: { onDark?: boolean }) {
  return <BrandLogo onDark={onDark} className={onDark ? "h-24" : "h-14 sm:h-16"} />;
}

function AdminLoginPage() {
  const session = useAdminSession();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (session.status === "authorized") void navigate({ to: "/admin", replace: true });
  }, [navigate, session.status]);

  async function handleLogin(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const config = await getConnectionStatus();
      if (!config.configured) {
        setNotice("O acesso aguarda a configuração da conexão do Supabase existente.");
        return;
      }
      configureProvider(config.url, config.publishableKey);
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) {
        setNotice("E-mail ou senha inválidos. Confira os dados e tente novamente.");
        return;
      }
      await session.refresh();
    } catch {
      setNotice("Não foi possível entrar. Verifique a conexão e tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[1fr_1fr]">
      <section className="fine-grid relative hidden overflow-hidden bg-graphite p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        <div className="page-orb" aria-hidden="true" />
        <Link to="/" aria-label="Voltar ao site da CSR Contabilidade" className="relative w-fit rounded-xl"><LoginBrand onDark /></Link>
        <div className="relative max-w-xl">
          <p className="eyebrow text-primary-foreground/45">Gestão CSR</p>
          <h1 className="display-title mt-8 text-5xl">O seu site, o seu conteúdo e os seus atendimentos em um só lugar.</h1>
          <p className="mt-7 max-w-md text-sm leading-7 text-primary-foreground/60">Um ambiente reservado para manter a presença digital da CSR atualizada e acompanhar cada nova solicitação.</p>
        </div>
        <div className="relative flex items-center gap-3 text-[0.65rem] uppercase tracking-[0.16em] text-primary-foreground/40">
          <ShieldCheck className="size-4" /> Acesso protegido por autenticação e permissão
        </div>
      </section>

      <section className="relative flex items-center justify-center px-5 py-8 sm:px-10">
        <div className="light-grid absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="relative w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Link to="/" className="rounded-xl"><LoginBrand /></Link>
            <ThemeToggle />
          </div>
          <div className="mb-6 hidden justify-end lg:flex"><ThemeToggle /></div>
          <div className="rounded-[1.75rem] border border-border bg-card p-6 shadow-[0_25px_80px_-45px_rgb(10_31_68_/_45%)] sm:p-9">
            <Link to="/" className="mb-9 flex w-fit items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-muted-foreground hover:text-foreground">
              <ArrowLeft className="size-4" /> Voltar ao site
            </Link>

            {session.status === "loading" || session.status === "authorized" ? (
              <div className="py-20 text-center" role="status">
                <LockKeyhole className="mx-auto size-7 animate-pulse text-primary" />
                <p className="mt-5 text-sm text-muted-foreground">Verificando acesso...</p>
              </div>
            ) : session.status === "unauthorized" ? (
              <div>
                <div className="flex size-12 items-center justify-center rounded-xl bg-secondary text-primary"><ShieldX className="size-5" /></div>
                <h2 className="display-title mt-7 text-3xl">Conta sem permissão.</h2>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">A conta <strong className="text-foreground">{session.email}</strong> está autenticada, mas não é administradora. O acesso é concedido pelo responsável técnico diretamente no banco de dados.</p>
                <Button className="mt-7 h-12 w-full rounded-xl" onClick={() => void session.signOut()}>Entrar com outra conta</Button>
              </div>
            ) : (
              <>
                <p className="eyebrow text-primary">Área restrita</p>
                <h2 className="display-title mt-6 text-3xl sm:text-4xl">Bem-vindo de volta.</h2>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">Entre com a conta autorizada para acessar o painel.</p>
                <form onSubmit={handleLogin} className="mt-8 space-y-5">
                  <div className="grid gap-2">
                    <Label htmlFor="admin-email">E-mail</Label>
                    <Input id="admin-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} className="h-12 rounded-xl bg-background" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="admin-password">Senha</Label>
                    <Input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="h-12 rounded-xl bg-background" />
                  </div>
                  {notice ? <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm leading-6 text-destructive">{notice}</p> : null}
                  <Button type="submit" disabled={busy} className="h-12 w-full rounded-xl text-sm font-semibold">
                    {busy ? "Aguarde..." : "Entrar no painel"}
                    {!busy ? <ArrowRight className="size-4" aria-hidden="true" /> : null}
                  </Button>
                </form>
              </>
            )}
          </div>
          <p className="mt-6 text-center text-[0.65rem] uppercase tracking-[0.13em] text-muted-foreground">CSR Contabilidade · Gestão digital</p>
        </div>
      </section>
    </main>
  );
}

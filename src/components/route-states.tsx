import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

export function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <main className="site-container flex min-h-[70vh] flex-col items-start justify-center py-20">
      <p className="eyebrow text-muted-foreground">Não foi possível carregar</p>
      <h1 className="display-title mt-6 max-w-2xl text-3xl sm:text-4xl">Houve uma falha ao buscar as informações.</h1>
      <p className="mt-5 text-muted-foreground">Tente novamente em alguns instantes.</p>
      <div className="mt-8 flex gap-3">
        <button
          type="button"
          onClick={() => {
            void router.invalidate();
            reset();
          }}
          className="rounded-lg bg-primary px-5 py-3 text-sm font-bold text-primary-foreground"
        >
          Tentar novamente
        </button>
        <Link to="/" className="rounded-lg border border-border px-5 py-3 text-sm font-bold">
          Página inicial
        </Link>
      </div>
    </main>
  );
}

export function RouteNotFound() {
  return (
    <main className="site-container flex min-h-[70vh] flex-col items-start justify-center py-20">
      <p className="eyebrow text-muted-foreground">Conteúdo não encontrado</p>
      <h1 className="display-title mt-6 max-w-2xl text-3xl sm:text-4xl">Este conteúdo não está disponível.</h1>
      <p className="mt-5 text-muted-foreground">Ele pode ter sido movido ou ainda não foi publicado.</p>
      <Link to="/" className="mt-8 rounded-lg bg-primary px-5 py-3 text-sm font-bold text-primary-foreground">
        Voltar ao início
      </Link>
    </main>
  );
}

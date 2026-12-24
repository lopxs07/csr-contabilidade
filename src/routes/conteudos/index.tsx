import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, BookOpenText, Clock3, Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import { z } from "zod";

import { ArticleCard } from "@/components/article-card";
import { ContactCta, PublicShell } from "@/components/public-site";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate, pageHead, safeImage, type ArticleWithCategory } from "@/lib/content";
import { articlesQuery, siteQuery } from "@/lib/site.functions";

const searchSchema = z.object({
  q: z.string().default("").catch(""),
  category: z.string().default("").catch(""),
  page: z.number().default(1).catch(1),
});

export const Route = createFileRoute("/conteudos/")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ q: search.q, category: search.category, page: search.page }),
  loader: async ({ context, deps }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(siteQuery),
      context.queryClient.ensureQueryData(articlesQuery(deps.q, deps.category, deps.page)),
    ]);
  },
  head: () => pageHead("Conteúdos", "Artigos e informações sobre contabilidade, gestão empresarial e obrigações fiscais."),
  component: ArticlesPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function ArticlesPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [term, setTerm] = useState(search.q);
  const { data: site } = useSuspenseQuery(siteQuery);
  const { data } = useSuspenseQuery(articlesQuery(search.q, search.category, search.page));
  const articles = data.articles as ArticleWithCategory[];
  const pages = Math.max(1, Math.ceil(data.count / 9));

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    void navigate({ to: ".", search: { q: term.trim(), category: "", page: 1 } });
  }

  const chip = (active: boolean) =>
    `rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:border-primary/50"}`;
  const filtered = Boolean(search.q || search.category);
  const featured = !filtered && search.page === 1 ? articles[0] : undefined;
  const rest = featured ? articles.slice(1) : articles;
  const featuredImage = featured ? safeImage(featured.image_url) : "";

  return (
    <PublicShell settings={site.settings}>
      <section className="relative isolate overflow-hidden border-b border-border bg-background">
        <div className="light-grid absolute inset-0 -z-10" aria-hidden="true" />
        <div className="site-container grid gap-10 py-14 md:py-20 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-end">
          <div className="animate-rise-in">
            <p className="eyebrow text-primary">Conteúdos CSR</p>
            <h1 className="display-title mt-6 max-w-3xl text-4xl sm:text-5xl md:text-6xl">
              Informação clara para <span className="text-primary">decidir melhor.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground md:text-lg">
              Contabilidade, gestão e a rotina do seu negócio explicadas de forma objetiva.
            </p>
          </div>
          <form onSubmit={submitSearch} role="search" className="rounded-3xl border border-border bg-card p-5 shadow-[0_25px_60px_-45px_rgb(10_31_68_/_45%)]">
            <label htmlFor="article-search" className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">Buscar conteúdos</label>
            <div className="mt-3 flex gap-2">
              <Input
                id="article-search"
                type="search"
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="Buscar por título"
                className="h-12 rounded-xl bg-background"
                maxLength={100}
              />
              <Button type="submit" size="icon" className="size-12 shrink-0 rounded-xl" aria-label="Buscar">
                <Search className="size-4" />
              </Button>
            </div>
          </form>
        </div>
      </section>

      <section className="py-10 md:py-14">
        <div className="site-container">
          <div className="flex flex-wrap items-center gap-2 border-b border-border pb-6" role="group" aria-label="Filtrar por categoria">
            <span className="mr-2 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">Categorias</span>
            <button type="button" aria-pressed={!search.category} onClick={() => void navigate({ to: ".", search: { q: search.q, category: "", page: 1 } })} className={chip(!search.category)}>
              Todos
            </button>
            {site.categories.map((category) => (
              <button
                type="button"
                key={category.id}
                aria-pressed={search.category === category.id}
                onClick={() => void navigate({ to: ".", search: { q: search.q, category: category.id, page: 1 } })}
                className={chip(search.category === category.id)}
              >
                {category.name}
              </button>
            ))}
          </div>

          {search.q ? (
            <p className="mt-6 text-sm text-muted-foreground">
              {data.count} resultado{data.count === 1 ? "" : "s"} para <strong className="text-foreground">“{search.q}”</strong>
            </p>
          ) : null}

          {featured ? (
            <Link
              to="/conteudos/$slug"
              params={{ slug: featured.slug }}
              className="card-soft group mt-8 grid overflow-hidden lg:grid-cols-[1.1fr_1fr]"
            >
              <div className={`relative min-h-56 overflow-hidden lg:min-h-80 ${featuredImage ? "bg-graphite" : "article-placeholder"}`}>
                {featuredImage ? (
                  <img src={featuredImage} alt="" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                ) : (
                  <span className="absolute bottom-6 left-7 font-display text-8xl font-bold tracking-[-0.08em] text-primary-foreground/10" aria-hidden="true">CSR</span>
                )}
                <span className="absolute left-5 top-5 rounded-full bg-primary px-3.5 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.1em] text-primary-foreground">Em destaque</span>
              </div>
              <div className="flex flex-col justify-center p-7 sm:p-10">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">{featured.categories?.name ?? "Contabilidade"}</p>
                <h2 className="display-title mt-4 text-2xl sm:text-3xl lg:text-4xl">{featured.title}</h2>
                <p className="mt-4 line-clamp-3 text-sm leading-7 text-muted-foreground md:text-base">{featured.excerpt}</p>
                <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 text-xs text-muted-foreground">
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {featured.published_at ? <span>{formatDate(featured.published_at)}</span> : null}
                    <span className="inline-flex items-center gap-1.5"><Clock3 className="size-3.5" aria-hidden="true" /> {featured.reading_minutes} min de leitura</span>
                  </span>
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary">Ler conteúdo <ArrowUpRight className="size-4" aria-hidden="true" /></span>
                </div>
              </div>
            </Link>
          ) : null}

          {rest.length ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((article) => <ArticleCard key={article.id} article={article} />)}
            </div>
          ) : null}

          {!articles.length ? (
            <div className="relative mt-8 overflow-hidden rounded-3xl border border-border bg-paper px-6 py-16 text-center sm:py-20">
              <span className="outline-numeral pointer-events-none absolute -right-4 -top-6 font-display text-[9rem] font-extrabold leading-none tracking-tighter opacity-40" aria-hidden="true">CSR</span>
              <span className="relative mx-auto flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary"><BookOpenText className="size-6" strokeWidth={1.6} aria-hidden="true" /></span>
              <h2 className="display-title relative mt-6 text-2xl">{filtered ? "Nenhum conteúdo encontrado." : "Novos conteúdos em breve."}</h2>
              <p className="relative mx-auto mt-3 max-w-md text-sm leading-7 text-muted-foreground">
                {filtered ? "Tente outra busca ou outra categoria." : "A CSR está preparando as próximas publicações. Acompanhe esta página."}
              </p>
              {filtered ? (
                <button type="button" onClick={() => { setTerm(""); void navigate({ to: ".", search: { q: "", category: "", page: 1 } }); }} className="relative mt-7 rounded-xl border border-primary/30 bg-card px-5 py-3 text-sm font-semibold text-primary hover:bg-secondary">
                  Limpar filtros
                </button>
              ) : null}
            </div>
          ) : null}

          {pages > 1 ? (
            <nav aria-label="Paginação" className="mt-12 flex flex-wrap items-center justify-center gap-2">
              {Array.from({ length: pages }, (_, index) => index + 1).map((page) => (
                <button
                  type="button"
                  key={page}
                  aria-label={`Página ${page}`}
                  aria-current={search.page === page ? "page" : undefined}
                  onClick={() => void navigate({ to: ".", search: { q: search.q, category: search.category, page } })}
                  className={`size-10 rounded-xl border text-sm font-semibold ${search.page === page ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/50"}`}
                >
                  {page}
                </button>
              ))}
            </nav>
          ) : null}
        </div>
      </section>
      <ContactCta />
    </PublicShell>
  );
}

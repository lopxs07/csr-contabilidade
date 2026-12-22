import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import { z } from "zod";

import { ArticleCard } from "@/components/article-card";
import { ContactCta, PageIntro, PublicShell } from "@/components/public-site";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pageHead, type ArticleWithCategory } from "@/lib/content";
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

  return (
    <PublicShell settings={site.settings}>
      <PageIntro
        title="Conteúdos"
        description="Informação clara sobre contabilidade, gestão e a rotina do seu negócio."
      />
      <section className="py-12 md:py-16">
        <div className="site-container">
          <div className="flex flex-col gap-5 rounded-xl border border-border bg-paper p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2" aria-label="Filtrar por categoria">
              <button
                type="button"
                onClick={() => void navigate({ to: ".", search: { q: search.q, category: "", page: 1 } })}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${!search.category ? "border-graphite bg-graphite text-primary-foreground" : "border-border bg-card hover:border-silver"}`}
              >
                Todos
              </button>
              {site.categories.map((category) => (
                <button
                  type="button"
                  key={category.id}
                  onClick={() => void navigate({ to: ".", search: { q: search.q, category: category.id, page: 1 } })}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${search.category === category.id ? "border-graphite bg-graphite text-primary-foreground" : "border-border bg-card hover:border-silver"}`}
                >
                  {category.name}
                </button>
              ))}
            </div>
            <form onSubmit={submitSearch} className="flex w-full gap-2 lg:max-w-xs" role="search">
              <label htmlFor="article-search" className="sr-only">Buscar conteúdos</label>
              <Input
                id="article-search"
                type="search"
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="Buscar por título"
                className="h-11 bg-card"
                maxLength={100}
              />
              <Button type="submit" size="icon" className="size-11 shrink-0 bg-graphite hover:bg-graphite-soft" aria-label="Buscar">
                <Search className="size-4" />
              </Button>
            </form>
          </div>

          {articles.length ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {articles.map((article) => <ArticleCard key={article.id} article={article} />)}
            </div>
          ) : (
            <div className="mt-8 rounded-xl border border-dashed border-border bg-paper px-6 py-16 text-center">
              <h2 className="text-xl font-bold tracking-tight">Nenhum conteúdo encontrado.</h2>
              <p className="mt-2 text-sm text-muted-foreground">Tente outra busca ou acompanhe as próximas publicações.</p>
            </div>
          )}

          {pages > 1 ? (
            <nav aria-label="Paginação" className="mt-12 flex items-center justify-center gap-2">
              {Array.from({ length: pages }, (_, index) => index + 1).map((page) => (
                <button
                  type="button"
                  key={page}
                  aria-label={`Página ${page}`}
                  aria-current={search.page === page ? "page" : undefined}
                  onClick={() => void navigate({ to: ".", search: { q: search.q, category: search.category, page } })}
                  className={`size-10 rounded-lg border text-sm font-semibold ${search.page === page ? "border-graphite bg-graphite text-primary-foreground" : "border-border"}`}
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

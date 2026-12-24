import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Clock3 } from "lucide-react";

import { ArticleCard } from "@/components/article-card";
import { ContactCta, PublicShell } from "@/components/public-site";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { formatDate, pageHead, safeImage, type ArticleWithCategory } from "@/lib/content";
import { articleQuery, siteQuery } from "@/lib/site.functions";

export const Route = createFileRoute("/conteudos/$slug")({
  loader: async ({ context, params }) => {
    const [, article] = await Promise.all([
      context.queryClient.ensureQueryData(siteQuery),
      context.queryClient.ensureQueryData(articleQuery(params.slug)),
    ]);
    if (!article) throw notFound();
    return article;
  },
  head: ({ loaderData }) => pageHead(loaderData?.seo_title || loaderData?.title || "Conteúdo", loaderData?.seo_description || loaderData?.excerpt || "Conteúdo da CSR Contabilidade."),
  component: ArticlePage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function ArticlePage() {
  const { slug } = Route.useParams();
  const { data: site } = useSuspenseQuery(siteQuery);
  const { data } = useSuspenseQuery(articleQuery(slug));
  if (!data) return null;
  const article = data as ArticleWithCategory;
  const image = safeImage(article.image_url);

  const category = article.categories?.name ?? "Contabilidade";
  const paragraphs = article.body.split(/\n\s*\n/).filter(Boolean);
  const more = (site.articles as ArticleWithCategory[]).filter((item) => item.slug !== article.slug).slice(0, 3);

  return (
    <PublicShell settings={site.settings}>
      <section className="relative isolate overflow-hidden border-b border-border bg-paper">
        <div className="light-grid absolute inset-0 -z-10" aria-hidden="true" />
        <div className={`site-container pt-12 md:pt-16 ${image ? "pb-28 md:pb-40" : "pb-12 md:pb-16"}`}>
          <Link to="/conteudos" search={{ q: "", category: "", page: 1 }} className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary">
            <ArrowLeft className="size-4" aria-hidden="true" /> Todos os conteúdos
          </Link>
          <div className="mt-9 max-w-4xl">
            <span className="inline-flex rounded-full bg-primary px-3.5 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.1em] text-primary-foreground">{category}</span>
            <h1 className="display-title mt-6 text-3xl sm:text-5xl lg:text-[3.5rem]">{article.title}</h1>
            {article.excerpt ? <p className="mt-6 max-w-3xl text-base leading-8 text-muted-foreground md:text-xl md:leading-9">{article.excerpt}</p> : null}
          </div>
        </div>
      </section>

      {image ? (
        <section className="site-container -mt-20 md:-mt-28">
          <div className="relative overflow-hidden rounded-[2rem] border border-border bg-graphite shadow-[0_35px_80px_-45px_rgb(10_31_68_/_60%)]">
            <img src={image} alt="" className="aspect-[16/9] w-full object-cover md:aspect-[16/7]" fetchPriority="high" />
          </div>
        </section>
      ) : null}

      <section className="site-container py-12 md:py-20">
        <article className="grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <dl className="grid grid-cols-2 gap-5 border-y border-border py-6 text-sm sm:grid-cols-3 lg:grid-cols-1 lg:border-y-0 lg:border-l-2 lg:border-primary lg:py-1 lg:pl-6">
              {article.published_at ? (
                <div>
                  <dt className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">Publicado em</dt>
                  <dd className="mt-1.5 font-semibold">{formatDate(article.published_at)}</dd>
                </div>
              ) : null}
              <div>
                <dt className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">Leitura</dt>
                <dd className="mt-1.5 inline-flex items-center gap-1.5 font-semibold"><Clock3 className="size-4 text-primary" aria-hidden="true" /> {article.reading_minutes} min</dd>
              </div>
              <div>
                <dt className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">Categoria</dt>
                <dd className="mt-1.5 font-semibold">{category}</dd>
              </div>
            </dl>
          </aside>
          <div className="min-w-0 max-w-3xl">
            <div className="article-prose space-y-7 text-base leading-8 text-foreground/85 md:text-lg md:leading-9">
              {paragraphs.map((paragraph, index) => (
                <p key={index} className="whitespace-pre-line">{paragraph}</p>
              ))}
            </div>
            <div className="mt-14 flex items-center gap-4 border-t border-border pt-6">
              <span className="h-px w-10 bg-primary" aria-hidden="true" />
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground">CSR Contabilidade · Conteúdo</p>
            </div>
          </div>
        </article>
      </section>

      {more.length ? (
        <section className="border-t border-border bg-paper py-14 md:py-20">
          <div className="site-container">
            <p className="eyebrow text-primary">Continue lendo</p>
            <h2 className="display-title mt-5 text-2xl sm:text-3xl">Outros conteúdos da CSR</h2>
            <div className="mt-9 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {more.map((item) => <ArticleCard key={item.id} article={item} />)}
            </div>
          </div>
        </section>
      ) : null}

      <ContactCta title="Precisa de orientação para a sua empresa?" text="Converse com a CSR sobre a sua rotina contábil e as próximas decisões do negócio." />
    </PublicShell>
  );
}

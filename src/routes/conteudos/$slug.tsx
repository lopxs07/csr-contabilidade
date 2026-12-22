import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Clock3 } from "lucide-react";

import { ContactCta, PageIntro, PublicShell } from "@/components/public-site";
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
  head: ({ loaderData }) =>
    pageHead(
      loaderData?.seo_title || loaderData?.title || "Conteúdo",
      loaderData?.seo_description || loaderData?.excerpt || "Conteúdo da CSR Contabilidade.",
    ),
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

  return (
    <PublicShell settings={site.settings}>
      <article>
        <PageIntro title={article.title} description={article.excerpt} {...(image ? { image } : {})}>
          <Link
            to="/conteudos"
            search={{ q: "", category: "", page: 1 }}
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-primary-foreground/70 hover:text-primary-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" /> Todos os conteúdos
          </Link>
          <div className="mb-2 flex flex-wrap items-center gap-3 text-xs text-primary-foreground/75">
            <span className="rounded-full bg-primary-foreground px-3 py-1 font-semibold text-graphite">
              {article.categories?.name ?? "Contabilidade"}
            </span>
            {article.published_at ? <span>{formatDate(article.published_at)}</span> : null}
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="size-3.5" aria-hidden="true" /> {article.reading_minutes} min de leitura
            </span>
          </div>
        </PageIntro>
        <div className="site-container py-12 md:py-16">
          <div className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-border bg-card p-6 text-base leading-8 text-foreground/85 sm:p-10">
            {article.body.split(/\n\s*\n/).filter(Boolean).map((paragraph, index) => (
              <p key={index} className="whitespace-pre-line">{paragraph}</p>
            ))}
          </div>
        </div>
      </article>
      <ContactCta />
    </PublicShell>
  );
}

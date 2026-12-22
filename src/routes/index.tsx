import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Award } from "lucide-react";

import { images } from "@/lib/images";
import { ArticleCard } from "@/components/article-card";
import { ContactCta, PublicShell, SectionHeading } from "@/components/public-site";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { ServiceCard } from "@/components/service-card";
import { pageHead, type ArticleWithCategory } from "@/lib/content";
import { siteQuery } from "@/lib/site.functions";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: () =>
    pageHead(
      "Contabilidade que fortalece o futuro da sua empresa",
      "Experiência, proximidade e soluções contábeis para decisões mais seguras. Mais de 20 anos ao lado de empresas em Horizonte, Ceará.",
    ),
  component: HomePage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function HomePage() {
  const { data } = useSuspenseQuery(siteQuery);
  const { settings, services } = data;
  const articles = data.articles as ArticleWithCategory[];

  return (
    <PublicShell settings={settings}>
      <section className="hero-motion relative isolate overflow-hidden bg-graphite text-primary-foreground">
        <img
          src={images.office}
          alt=""
          className="absolute inset-0 -z-20 size-full object-cover object-right grayscale"
          fetchPriority="high"
        />
        <div className="banner-overlay absolute inset-0 -z-10 max-md:bg-graphite/45" aria-hidden="true" />
        <div className="site-container grid min-h-[34rem] items-center gap-10 py-16 md:min-h-[30rem] md:grid-cols-[1.15fr_0.85fr] lg:min-h-[34rem] lg:py-20">
          <div className="animate-rise-in">
            <h1 className="max-w-xl text-4xl font-light leading-[1.12] tracking-tight sm:text-5xl lg:text-[3.5rem]">
              Contabilidade que <strong className="font-bold">fortalece</strong> o futuro da sua{" "}
              <strong className="font-bold">empresa.</strong>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-primary-foreground/80 sm:text-lg">
              Experiência, proximidade e soluções contábeis para decisões mais seguras.
            </p>
            <Link
              to="/servicos"
              className="silver-button mt-9 inline-flex items-center gap-3 rounded-lg px-6 py-3.5 text-sm font-bold"
            >
              Conheça nossas soluções <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="hidden justify-end md:flex" aria-hidden="true">
            <img
              src={images.symbol}
              alt=""
              width={1000}
              height={619}
              className="h-auto w-full max-w-md opacity-90 invert drop-shadow-2xl"
            />
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-card">
        <div className="site-container flex flex-col items-center gap-4 py-7 text-center sm:flex-row sm:justify-center sm:gap-7 sm:text-left">
          <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-full border-2 border-graphite text-graphite">
            <Award className="size-7" strokeWidth={1.6} aria-hidden="true" />
          </span>
          <span className="hidden h-12 w-px bg-border sm:block" aria-hidden="true" />
          <div>
            <p className="text-xl tracking-tight sm:text-2xl">
              Mais de <strong className="font-bold">20 anos de experiência</strong>
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Construindo histórias de sucesso ao lado dos nossos clientes.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="site-container">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Nossos serviços"
              title="Soluções contábeis completas para o seu negócio"
            />
            <Link to="/servicos" className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-graphite">
              Ver todos os serviços <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-paper py-14 md:py-20">
        <div className="site-container grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="aspect-[16/9] overflow-hidden rounded-2xl bg-graphite shadow-lg">
            <img
              src={images.office}
              alt="Sala de reuniões de um escritório corporativo"
              className="size-full object-cover object-right grayscale"
              loading="lazy"
            />
          </div>
          <div>
            <SectionHeading eyebrow="A empresa" title="Uma parceria construída com presença e confiança" />
            <p className="mt-5 text-sm leading-7 text-muted-foreground">{settings.history}</p>
            <Link
              to="/a-empresa"
              className="mt-7 inline-flex items-center gap-2.5 rounded-lg bg-graphite px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-graphite-soft"
            >
              Conheça a CSR <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {articles.length ? (
        <section className="py-14 md:py-20">
          <div className="site-container">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <SectionHeading eyebrow="Conteúdos" title="Informação para decidir melhor" />
              <Link
                to="/conteudos"
                search={{ q: "", category: "", page: 1 }}
                className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-graphite"
              >
                Ver todos <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-9 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {articles.slice(0, 3).map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </div>
        </section>
      ) : (
        <div className="h-14 md:h-20" aria-hidden="true" />
      )}

      <ContactCta />
    </PublicShell>
  );
}

import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, ChartNoAxesCombined, Handshake, MapPin, ShieldCheck, UsersRound } from "lucide-react";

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

const strengths = [
  { icon: ChartNoAxesCombined, title: "Visão estratégica", text: "Informações que apoiam cada decisão." },
  { icon: ShieldCheck, title: "Rotina em conformidade", text: "Segurança para a operação da empresa." },
  { icon: UsersRound, title: "Atendimento próximo", text: "Relações construídas com atenção." },
  { icon: Handshake, title: "Parceria para crescer", text: "Experiência a serviço do seu futuro." },
];

function HomePage() {
  const { data } = useSuspenseQuery(siteQuery);
  const { settings, services } = data;
  const articles = data.articles as ArticleWithCategory[];

  return (
    <PublicShell settings={settings}>
      <section className="hero-premium relative isolate overflow-hidden">
        <div className="light-grid absolute inset-0" aria-hidden="true" />
        <div className="site-container relative grid gap-12 py-16 lg:min-h-[42rem] lg:grid-cols-[1.04fr_0.96fr] lg:items-center lg:py-20">
          <div className="animate-rise-in">
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card/80 px-4 py-2 text-[0.7rem] font-bold uppercase tracking-[0.11em] text-primary shadow-sm">
              <span className="size-1.5 rounded-full bg-primary" /> Contabilidade estratégica, atendimento próximo
            </p>
            <h1 className="display-title mt-8 max-w-2xl text-[2.75rem] sm:text-6xl lg:text-[4.15rem]">
              Clareza para decidir.<br />
              <span className="text-primary">Confiança para crescer.</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-8 text-muted-foreground md:text-lg">
              Experiência, proximidade e soluções contábeis para transformar obrigações em decisões mais seguras para a sua empresa.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/servicos" className="silver-button inline-flex items-center gap-3 rounded-xl px-6 py-4 text-sm font-semibold">
                Conheça nossos serviços <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link to="/contato" className="inline-flex items-center gap-3 rounded-xl border border-primary/25 bg-card/70 px-6 py-4 text-sm font-semibold text-primary hover:bg-card">
                Fale conosco <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-t border-primary/15 pt-6 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-primary" /> Mais de 20 anos de experiência</span>
              <span className="inline-flex items-center gap-2"><MapPin className="size-4 text-primary" /> Horizonte, Ceará</span>
            </div>
          </div>

          <div className="relative lg:pl-5">
            <div className="absolute -left-4 -top-5 h-28 w-28 rounded-tl-[2rem] border-l-2 border-t-2 border-primary/40" aria-hidden="true" />
            <div className="photo-frame aspect-[4/4.4] sm:aspect-[4/3.5] lg:aspect-[4/4.5]">
              <img src="/images/csr-parceria.webp" alt="Duas pessoas apertando as mãos em um gesto de parceria profissional" className="hero-photo size-full object-cover" fetchPriority="high" />
              <div className="absolute inset-x-0 bottom-0 z-10 p-7 text-primary-foreground sm:p-9">
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-primary-foreground/55">CSR Contabilidade</p>
                <p className="display-title mt-3 max-w-sm text-2xl sm:text-3xl">Experiência que organiza o presente e prepara o futuro.</p>
              </div>
            </div>
            <div className="absolute -top-5 right-5 z-20 rounded-2xl border border-primary-foreground/20 bg-graphite px-5 py-4 text-primary-foreground shadow-xl">
              <p className="font-display text-3xl font-bold">20+</p>
              <p className="mt-1 text-[0.65rem] uppercase tracking-[0.14em] text-primary-foreground/55">anos ao lado de empresas</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className="site-container grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {strengths.map(({ icon: Icon, title, text }, index) => (
            <article key={title} className="flex gap-4 border-b border-border px-2 py-7 last:border-0 sm:odd:border-r lg:border-b-0 lg:border-r lg:px-7 lg:last:border-r-0">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                <Icon className="size-5" strokeWidth={1.6} aria-hidden="true" />
              </span>
              <div>
                <p className="text-[0.62rem] font-bold tracking-[0.15em] text-primary/60">0{index + 1}</p>
                <h2 className="mt-1 text-sm font-bold">{title}</h2>
                <p className="mt-1.5 text-xs leading-5 text-muted-foreground">{text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="site-container">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <SectionHeading
              eyebrow="Nossos serviços"
              title="Soluções completas para cada momento do seu negócio"
              description="Da rotina fiscal ao planejamento, cada área recebe atenção técnica e uma comunicação clara."
            />
            <Link to="/servicos" className="inline-flex w-fit items-center gap-2 rounded-lg border border-border px-4 py-3 text-sm font-semibold text-primary hover:bg-secondary">
              Ver todos os serviços <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => <ServiceCard key={service.id} service={service} index={index} />)}
          </div>
        </div>
      </section>

      <section className="bg-paper py-16 md:py-24">
        <div className="site-container grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div className="relative overflow-hidden rounded-[2rem] border border-primary/15 bg-card p-6 shadow-[0_28px_80px_-42px_rgba(10,31,68,0.45)] sm:p-8">
            <div className="absolute inset-0 light-grid opacity-70" aria-hidden="true" />
            <div className="relative">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-primary">Gestão e planejamento</p>
                  <h3 className="display-title mt-2 text-2xl sm:text-3xl">Visão para avançar.</h3>
                </div>
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary"><ChartNoAxesCombined className="size-6" aria-hidden="true" /></span>
              </div>
              <div className="mt-8 overflow-hidden rounded-2xl border border-primary/10 bg-background/80 p-4 sm:p-6">
                <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground"><span className="size-2 rounded-full bg-primary" /> Planejamento com clareza</div>
                <svg viewBox="0 0 520 190" className="mt-4 w-full" role="img" aria-label="Ilustração abstrata de linhas conectadas que representam planejamento e evolução, sem dados numéricos">
                  <defs><linearGradient id="csr-line" x1="0" x2="1"><stop offset="0%" stopColor="#0B63CE" /><stop offset="100%" stopColor="#8BB8F8" /></linearGradient><linearGradient id="csr-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3282F6" stopOpacity=".22" /><stop offset="100%" stopColor="#3282F6" stopOpacity="0" /></linearGradient></defs>
                  <path d="M0 150H520 M0 105H520 M0 60H520" stroke="currentColor" opacity=".08" strokeDasharray="4 8" />
                  <path d="M0 160 C55 145 70 120 120 130 S190 145 235 95 S315 110 350 78 S430 70 520 20 L520 190 L0 190Z" fill="url(#csr-fill)" />
                  <path d="M0 160 C55 145 70 120 120 130 S190 145 235 95 S315 110 350 78 S430 70 520 20" fill="none" stroke="url(#csr-line)" strokeWidth="4" strokeLinecap="round" />
                  <circle cx="120" cy="130" r="6" fill="#0B63CE" /><circle cx="235" cy="95" r="6" fill="#3282F6" /><circle cx="350" cy="78" r="6" fill="#3282F6" /><circle cx="520" cy="20" r="6" fill="#8BB8F8" />
                </svg>
                <div className="mt-5 grid grid-cols-3 gap-2 border-t border-border pt-4 text-center text-[0.65rem] font-semibold text-muted-foreground sm:text-xs"><span>Organização</span><span>Estratégia</span><span>Parceria</span></div>
              </div>
              <p className="mt-4 text-xs leading-6 text-muted-foreground">Elementos ilustrativos — sem indicadores ou resultados simulados.</p>
            </div>
          </div>
          <div className="lg:pl-6">
            <p className="eyebrow text-primary">Sobre a CSR</p>
            <h2 className="display-title mt-6 text-3xl sm:text-5xl">Tradição, confiança e compromisso em cada relação.</h2>
            <p className="mt-6 text-sm leading-8 text-muted-foreground md:text-base">{settings.history}</p>
            <div className="mt-8 grid grid-cols-2 gap-4 border-y border-border py-6">
              <div><p className="font-display text-3xl font-bold text-primary">20+</p><p className="mt-1 text-xs text-muted-foreground">anos de experiência</p></div>
              <div><p className="font-display text-3xl font-bold text-primary">{String(services.length).padStart(2, "0")}</p><p className="mt-1 text-xs text-muted-foreground">áreas de atuação</p></div>
            </div>
            <Link to="/a-empresa" className="mt-8 inline-flex items-center gap-2.5 text-sm font-bold text-primary">
              Conheça a nossa história <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {articles.length ? (
        <section className="py-16 md:py-24">
          <div className="site-container">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
              <SectionHeading eyebrow="Conteúdos" title="Informação para decidir melhor" description="Conteúdos objetivos para acompanhar a rotina contábil e a gestão da sua empresa." />
              <Link to="/conteudos" search={{ q: "", category: "", page: 1 }} className="inline-flex w-fit items-center gap-2 text-sm font-bold text-primary">
                Ver todos <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {articles.slice(0, 3).map((article) => <ArticleCard key={article.id} article={article} />)}
            </div>
          </div>
        </section>
      ) : null}

      <ContactCta title="Vamos conversar sobre o próximo passo da sua empresa?" text="Conte o que o seu negócio precisa. A CSR está pronta para ouvir e orientar." />
    </PublicShell>
  );
}

import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Eye, Flag, Gem } from "lucide-react";

import { ContactCta, PageIntro, PublicShell, SectionHeading } from "@/components/public-site";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { pageHead } from "@/lib/content";
import { images } from "@/lib/images";
import { siteQuery } from "@/lib/site.functions";

export const Route = createFileRoute("/a-empresa")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: () => pageHead("A empresa", "Conheça a história, o propósito e a forma de atuação da CSR Contabilidade."),
  component: AboutPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function AboutPage() {
  const { data } = useSuspenseQuery(siteQuery);
  const { settings, services } = data;
  const principles = [
    { icon: Flag, title: "Missão", text: settings.mission || "Oferecer suporte contábil próximo e organizado, transformando informações em apoio para decisões mais seguras." },
    { icon: Eye, title: "Visão", text: settings.vision || "Ser reconhecida pela confiança construída em cada relação e pela contribuição para o desenvolvimento dos clientes." },
    { icon: Gem, title: "Valores", text: settings.values_text || "Proximidade, responsabilidade, clareza, ética e atenção às necessidades de cada negócio." },
  ];
  const stats = [
    { value: "20+", label: "anos de experiência" },
    { value: String(services.length).padStart(2, "0"), label: "áreas de atuação" },
    { value: "Horizonte", label: "Ceará, Brasil" },
  ];

  return (
    <PublicShell settings={settings}>
      <PageIntro eyebrow="Nossa história" title="Experiência que orienta. Proximidade que aproxima." description="Há mais de duas décadas, a CSR constrói relações de confiança ao lado de empresas em Horizonte, Ceará." />

      <section className="py-16 md:py-24">
        <div className="site-container grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div className="photo-frame aspect-[4/3]">
            <img src={images.building} alt="Fachada de edifício corporativo moderno com estrutura de vidro azul" className="size-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 z-10 p-8 text-primary-foreground">
              <p className="eyebrow text-primary-foreground/60">Nossa essência</p>
              <p className="display-title mt-4 max-w-md text-2xl sm:text-3xl">Conhecimento técnico com atendimento verdadeiramente próximo.</p>
            </div>
          </div>
          <div>
            <SectionHeading eyebrow="Quem somos" title="Uma história escrita ao lado dos nossos clientes" />
            <p className="mt-6 whitespace-pre-line text-base leading-8 text-muted-foreground">{settings.history}</p>
            <dl className="mt-9 grid grid-cols-3 gap-3 border-t border-border pt-7">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="font-display text-xl font-bold text-primary sm:text-3xl">{stat.value}</dt>
                  <dd className="mt-2 text-[0.7rem] leading-5 text-muted-foreground sm:text-xs">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="bg-paper py-16 md:py-24">
        <div className="site-container">
          <SectionHeading eyebrow="O que nos orienta" title="Princípios que dão direção ao nosso trabalho" description="Uma atuação responsável começa pela clareza do que orienta cada escolha e cada relação." />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {principles.map(({ icon: Icon, title, text }, index) => (
              <article key={title} className="card-soft relative overflow-hidden p-7">
                <span className="absolute right-5 top-4 font-display text-5xl font-bold text-primary/[0.07]">0{index + 1}</span>
                <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
                  <Icon className="size-5" strokeWidth={1.6} aria-hidden="true" />
                </span>
                <h3 className="display-title mt-7 text-2xl">{title}</h3>
                <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted-foreground">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ContactCta title="Construa o futuro do seu negócio com a CSR." text="Experiência e proximidade para apoiar as decisões da sua empresa." />
    </PublicShell>
  );
}

import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Eye, Flag, Gem } from "lucide-react";

import { images } from "@/lib/images";
import { ContactCta, PageIntro, PublicShell, SectionHeading } from "@/components/public-site";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { pageHead } from "@/lib/content";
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
    {
      icon: Flag,
      title: "Missão",
      text: settings.mission || "Oferecer suporte contábil próximo e organizado, transformando informações em apoio para decisões mais seguras.",
    },
    {
      icon: Eye,
      title: "Visão",
      text: settings.vision || "Ser reconhecida pela confiança construída em cada relação e pela contribuição para o desenvolvimento dos clientes.",
    },
    {
      icon: Gem,
      title: "Valores",
      text: settings.values_text || "Proximidade, responsabilidade, clareza, ética e atenção às necessidades de cada negócio.",
    },
  ];
  const stats = [
    { value: "20+", label: "anos de experiência" },
    { value: String(services.length).padStart(2, "0"), label: "áreas de atuação" },
    { value: "Horizonte", label: "Ceará, Brasil" },
  ];

  return (
    <PublicShell settings={settings}>
      <PageIntro
        title="A empresa"
        description="Experiência que orienta. Proximidade que faz a diferença em cada decisão do seu negócio."
      />
      <section className="py-14 md:py-20">
        <div className="site-container">
          <div className="aspect-[16/9] overflow-hidden rounded-2xl bg-graphite shadow-lg md:aspect-[21/9]">
            <img
              src={images.office}
              alt="Sala de reuniões de um escritório corporativo moderno"
              className="size-full object-cover object-right grayscale"
            />
          </div>
          <div className="mt-10 grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
            <div>
              <SectionHeading eyebrow="Nossa história" title="Uma história escrita ao lado dos nossos clientes" />
              <p className="mt-5 whitespace-pre-line text-base leading-8 text-muted-foreground">{settings.history}</p>
            </div>
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-1">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-xl border border-border bg-paper p-5">
                  <dt className="text-2xl font-bold tracking-tight">{stat.value}</dt>
                  <dd className="mt-1 text-sm text-muted-foreground">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
      <section className="bg-paper py-14 md:py-20">
        <div className="site-container">
          <SectionHeading eyebrow="O que nos orienta" title="Missão, visão e valores" />
          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {principles.map(({ icon: Icon, title, text }) => (
              <article key={title} className="rounded-xl border border-border bg-card p-6">
                <span className="inline-flex size-12 items-center justify-center rounded-xl bg-graphite text-primary-foreground">
                  <Icon className="size-6" strokeWidth={1.6} aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg font-bold">{title}</h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-7 text-muted-foreground">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <div className="h-14 md:h-20" aria-hidden="true" />
      <ContactCta />
    </PublicShell>
  );
}

import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { ContactCta, PublicShell } from "@/components/public-site";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { ServiceIcon } from "@/components/service-card";
import { pageHead } from "@/lib/content";
import { siteQuery } from "@/lib/site.functions";

export const Route = createFileRoute("/servicos/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: () => pageHead("Serviços", "Conheça as soluções fiscais, trabalhistas, empresariais e tributárias da CSR Contabilidade."),
  component: ServicesPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function ServicesPage() {
  const { data } = useSuspenseQuery(siteQuery);
  const { services } = data;
  const total = String(services.length).padStart(2, "0");

  return (
    <PublicShell settings={data.settings}>
      <section className="relative isolate overflow-hidden border-b border-border bg-paper">
        <div className="light-grid absolute inset-0 -z-10" aria-hidden="true" />
        <div className="site-container grid gap-10 py-16 md:py-24 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="animate-rise-in">
            <p className="eyebrow text-primary">Áreas de atuação</p>
            <h1 className="display-title mt-6 max-w-3xl text-4xl sm:text-5xl md:text-6xl">
              Soluções contábeis para o seu negócio <span className="text-primary">avançar.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-muted-foreground md:text-lg">
              Um portfólio completo para organizar rotinas, cumprir obrigações e apoiar decisões com segurança.
            </p>
          </div>
          {services.length ? (
            <div className="flex items-end gap-5 border-l-2 border-primary pl-6">
              <span className="outline-numeral font-display text-7xl font-extrabold leading-none tracking-tighter lg:text-9xl" aria-hidden="true">{total}</span>
              <p className="pb-2 text-xs font-bold uppercase leading-5 tracking-[0.16em] text-muted-foreground">
                <span className="sr-only">{services.length} </span>áreas de<br />atuação
              </p>
            </div>
          ) : null}
        </div>
      </section>

      <section className="py-12 md:py-20">
        <div className="site-container">
          <div className="grid gap-3 pb-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-end">
            <h2 className="display-title text-2xl sm:text-3xl">Conhecimento técnico aplicado à realidade da sua empresa</h2>
            <p className="text-sm leading-7 text-muted-foreground md:text-right">Explore cada área e encontre o suporte mais adequado para o momento do seu negócio.</p>
          </div>

          {services.length ? (
            <ol className="border-t border-border">
              {services.map((service, index) => (
                <li key={service.id} className="border-b border-border">
                  <Link
                    to="/servicos/$slug"
                    params={{ slug: service.slug }}
                    className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-4 px-2 py-7 hover:bg-paper sm:px-5 md:grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,1.15fr)_auto] md:gap-x-8 md:py-9"
                  >
                    <span className="col-span-2 font-display text-sm font-bold tracking-[0.14em] text-primary/55 md:col-span-1">{String(index + 1).padStart(2, "0")}</span>
                    <span className="flex min-w-0 items-center gap-4">
                      <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                        <ServiceIcon name={service.icon} className="size-5" />
                      </span>
                      <span className="display-title min-w-0 text-xl leading-snug group-hover:text-primary sm:text-2xl lg:text-[1.75rem]">{service.name}</span>
                    </span>
                    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-primary/25 text-primary transition-transform group-hover:translate-x-1 group-hover:bg-primary group-hover:text-primary-foreground md:order-last">
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </span>
                    <span className="col-span-2 text-sm leading-7 text-muted-foreground md:col-span-1">{service.description}</span>
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <p className="rounded-2xl border border-dashed border-border bg-paper px-6 py-16 text-center text-muted-foreground">Os serviços estão sendo atualizados.</p>
          )}
        </div>
      </section>

      <ContactCta title="Encontre o suporte certo para a sua empresa." text="Converse com a CSR sobre as necessidades e os próximos passos do seu negócio." label="Solicitar atendimento" />
    </PublicShell>
  );
}

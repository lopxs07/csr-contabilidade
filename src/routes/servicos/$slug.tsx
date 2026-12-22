import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";

import { ContactCta, PageIntro, PublicShell } from "@/components/public-site";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { ServiceIcon } from "@/components/service-card";
import { pageHead } from "@/lib/content";
import { serviceQuery, siteQuery } from "@/lib/site.functions";

export const Route = createFileRoute("/servicos/$slug")({
  loader: async ({ context, params }) => {
    const [, service] = await Promise.all([
      context.queryClient.ensureQueryData(siteQuery),
      context.queryClient.ensureQueryData(serviceQuery(params.slug)),
    ]);
    if (!service) throw notFound();
    return service;
  },
  head: ({ loaderData }) =>
    pageHead(loaderData?.name ?? "Serviço", loaderData?.description ?? "Serviços da CSR Contabilidade."),
  component: ServicePage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function ServicePage() {
  const { slug } = Route.useParams();
  const { data: site } = useSuspenseQuery(siteQuery);
  const { data: service } = useSuspenseQuery(serviceQuery(slug));
  if (!service) return null;
  const benefits = service.benefits.split("\n").filter(Boolean);
  const included = service.included
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

  return (
    <PublicShell settings={site.settings}>
      <PageIntro title={service.name} description={service.description}>
        <Link
          to="/servicos"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-primary-foreground/70 hover:text-primary-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> Todos os serviços
        </Link>
        <span className="mb-5 flex size-14 items-center justify-center rounded-xl bg-primary-foreground/10 ring-1 ring-primary-foreground/25">
          <ServiceIcon name={service.icon} className="size-7" />
        </span>
      </PageIntro>
      <section className="py-12 md:py-16">
        <div className="site-container grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
          <div className="rounded-2xl border border-border bg-card p-6 sm:p-9">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">Como atuamos</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Atenção aos detalhes, clareza em cada etapa
            </h2>
            <p className="mt-5 whitespace-pre-line text-base leading-8 text-muted-foreground">{service.details}</p>
            {included.length ? (
              <div className="mt-8 border-t border-border pt-7">
                <h3 className="text-lg font-bold">O que está incluído</h3>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {included.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm leading-6 text-muted-foreground">
                      <Check className="mt-1 size-4 shrink-0 text-graphite" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
          <aside className="rounded-2xl border border-border bg-paper p-6 sm:p-8">
            <h2 className="text-lg font-bold">O que você encontra</h2>
            <ul className="mt-5 space-y-4">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3 text-sm leading-6">
                  <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-graphite text-primary-foreground">
                    <Check className="size-3" aria-hidden="true" />
                  </span>
                  {benefit}
                </li>
              ))}
            </ul>
            <Link
              to="/contato"
              className="mt-7 inline-flex w-full items-center justify-center gap-2.5 rounded-lg bg-graphite px-5 py-3.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-graphite-soft"
            >
              Solicitar atendimento <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </section>
      <ContactCta />
    </PublicShell>
  );
}

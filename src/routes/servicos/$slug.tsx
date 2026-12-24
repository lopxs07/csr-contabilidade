import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowDown, ArrowLeft, ArrowUpRight } from "lucide-react";

import { ContactCta, PublicShell } from "@/components/public-site";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { ServiceIcon } from "@/components/service-card";
import { ServiceSections } from "@/components/service-sections";
import { pageHead } from "@/lib/content";
import { resolveContent, type PageSection } from "@/lib/service-content";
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

const lines = (value: string) => value.split("\n").map((item) => item.trim()).filter(Boolean);

function ServicePage() {
  const { slug } = Route.useParams();
  const { data: site } = useSuspenseQuery(siteQuery);
  const { data: service } = useSuspenseQuery(serviceQuery(slug));
  if (!service) return null;
  const content = resolveContent(service.slug, service.page_content);
  // Serviços sem página personalizada usam os campos básicos do cadastro.
  const basic: PageSection[] = [
    { layout: "texto", title: "", text: service.details, items: "" },
    { layout: "lista", title: "", text: "", items: [...lines(service.included ?? ""), ...lines(service.benefits)].join("\n") },
  ];
  const sections = content?.sections ?? basic.filter((section) => section.text || section.items);

  const anchors = sections.map((section, index) => ({ title: section.title, index })).filter((item) => item.title);
  const others = site.services.filter((item) => item.slug !== service.slug);

  return (
    <PublicShell settings={site.settings}>
      <section className="relative isolate overflow-hidden bg-graphite text-primary-foreground">
        <div className="fine-grid absolute inset-0 -z-10" aria-hidden="true" />
        <div className="site-container grid gap-12 py-14 md:py-20 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end">
          <div className="animate-rise-in">
            <Link to="/servicos" className="inline-flex items-center gap-2 text-sm font-medium text-primary-foreground/70 hover:text-primary-foreground">
              <ArrowLeft className="size-4" aria-hidden="true" /> Todos os serviços
            </Link>
            <div className="mt-9 flex items-center gap-4">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                <ServiceIcon name={service.icon} className="size-7" />
              </span>
              <p className="text-xs font-bold uppercase tracking-[0.17em] text-primary-foreground/60">{content?.headline ? service.name : "Serviço CSR"}</p>
            </div>
            <h1 className="display-title mt-7 max-w-3xl text-4xl sm:text-5xl lg:text-[3.5rem]">{content?.headline || service.name}</h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-primary-foreground/70 md:text-lg">{content?.subtitle || service.description}</p>
          </div>
          {anchors.length ? (
            <nav aria-label="Nesta página" className="rounded-3xl border border-primary-foreground/15 bg-primary-foreground/5 p-6 backdrop-blur-sm">
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.17em] text-primary-foreground/45">Nesta página</p>
              <ol className="mt-4 divide-y divide-primary-foreground/10">
                {anchors.map((item) => (
                  <li key={item.index}>
                    <a href={`#secao-${item.index + 1}`} className="group flex items-start gap-4 py-3.5 text-sm leading-6 text-primary-foreground/75 hover:text-primary-foreground">
                      <span className="font-display text-xs font-bold leading-6 text-primary-foreground/40">{String(item.index + 1).padStart(2, "0")}</span>
                      <span className="min-w-0 flex-1">{item.title}</span>
                      <ArrowDown className="mt-1 size-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          ) : null}
        </div>
        <div className="absolute bottom-0 left-0 h-1 w-32 bg-primary" aria-hidden="true" />
      </section>
      <ServiceSections sections={sections} extra={content?.extra ?? ""} />
      {others.length ? (
        <section className="border-t border-border bg-paper py-14 md:py-20">
          <div className="site-container">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
              <div>
                <p className="eyebrow text-primary">Outras áreas</p>
                <h2 className="display-title mt-5 text-2xl sm:text-3xl">Conheça também</h2>
              </div>
              <Link to="/servicos" className="text-sm font-bold text-primary">Ver todos</Link>
            </div>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((item) => (
                <li key={item.id}>
                  <Link to="/servicos/$slug" params={{ slug: item.slug }} className="group flex h-full items-center gap-4 rounded-2xl border border-border bg-card p-4 hover:border-primary/50">
                    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                      <ServiceIcon name={item.icon} className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1 text-sm font-bold leading-5">{item.name}</span>
                    <ArrowUpRight className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
      <ContactCta
        title={content?.closingTitle || `Fale sobre ${service.name}`}
        text={content?.closingText ?? ""}
        label="Solicitar atendimento"
      />
    </PublicShell>
  );
}

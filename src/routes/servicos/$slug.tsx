import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { ContactCta, PageIntro, PublicShell } from "@/components/public-site";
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

  return (
    <PublicShell settings={site.settings}>
      <PageIntro
        {...(content?.headline ? { eyebrow: service.name } : {})}
        title={content?.headline || service.name}
        description={content?.subtitle || service.description}
      >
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
      <ServiceSections sections={sections} extra={content?.extra ?? ""} />
      <ContactCta
        title={content?.closingTitle || `Fale sobre ${service.name}`}
        text={content?.closingText ?? ""}
        label="Solicitar atendimento"
      />
    </PublicShell>
  );
}

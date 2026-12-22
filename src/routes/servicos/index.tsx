import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { ContactCta, PageIntro, PublicShell } from "@/components/public-site";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { ServiceCard } from "@/components/service-card";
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

  return (
    <PublicShell settings={data.settings}>
      <PageIntro title="Nossos serviços" description="Soluções contábeis completas para o seu negócio." />
      <section className="py-12 md:py-16">
        <div className="site-container">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
          {!data.services.length ? (
            <p className="py-16 text-center text-muted-foreground">Os serviços estão sendo atualizados.</p>
          ) : null}
        </div>
      </section>
      <ContactCta />
    </PublicShell>
  );
}

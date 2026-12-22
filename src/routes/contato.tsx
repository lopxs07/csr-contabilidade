import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Clock3, Instagram, Mail, MapPin, MessageCircle, Phone, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { images } from "@/lib/images";
import { ContactForm } from "@/components/contact-form";
import { PublicShell } from "@/components/public-site";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { instagramUrl, pageHead } from "@/lib/content";
import { siteQuery } from "@/lib/site.functions";

export const Route = createFileRoute("/contato")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: () => pageHead("Contato", "Entre em contato com a CSR Contabilidade e conte como podemos ajudar seu negócio."),
  component: ContactPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Channel({
  icon: Icon,
  title,
  href,
  external = false,
  children,
}: {
  icon: LucideIcon;
  title: string;
  href?: string;
  external?: boolean;
  children: ReactNode;
}) {
  const body = (
    <>
      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-primary-foreground/30">
        <Icon className="size-5" strokeWidth={1.6} aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <strong className="block text-sm font-bold">{title}</strong>
        <span className="block whitespace-pre-line break-words text-sm leading-6 text-primary-foreground/70">
          {children}
        </span>
      </span>
    </>
  );
  return href ? (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      className="flex items-start gap-4 transition-opacity hover:opacity-80"
    >
      {body}
    </a>
  ) : (
    <div className="flex items-start gap-4">{body}</div>
  );
}

function ContactPage() {
  const { data } = useSuspenseQuery(siteQuery);
  const { settings } = data;
  const whatsapp = settings.whatsapp.replace(/\D/g, "");
  const mapQuery = encodeURIComponent(settings.address);

  return (
    <PublicShell settings={settings}>
      <section className="relative isolate overflow-hidden bg-graphite text-primary-foreground">
        <img
          src={images.building}
          alt=""
          className="absolute inset-0 -z-20 size-full object-cover grayscale"
          fetchPriority="high"
        />
        <div className="absolute inset-0 -z-10 bg-graphite/85" aria-hidden="true" />
        <div className="site-container grid gap-10 py-14 md:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">Fale com a CSR</h1>
            <p className="mt-4 max-w-md text-base leading-7 text-primary-foreground/75">
              Estamos prontos para atender você com agilidade e profissionalismo.
            </p>
            <div className="mt-9 space-y-6">
              {whatsapp ? (
                <Channel icon={MessageCircle} title="Atendimento pelo WhatsApp" href={`https://wa.me/${whatsapp}`} external>
                  Tire suas dúvidas de forma rápida.
                </Channel>
              ) : null}
              {settings.address ? (
                <Channel
                  icon={MapPin}
                  title="Nossa localização"
                  href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                  external
                >
                  {settings.address}
                </Channel>
              ) : null}
              {settings.hours ? (
                <Channel icon={Clock3} title="Horário de atendimento">
                  {settings.hours}
                </Channel>
              ) : null}
              {settings.phone ? (
                <Channel icon={Phone} title="Telefone" href={`tel:${settings.phone}`}>
                  {settings.phone}
                </Channel>
              ) : null}
              {settings.email ? (
                <Channel icon={Mail} title="E-mail" href={`mailto:${settings.email}`}>
                  {settings.email}
                </Channel>
              ) : null}
              {settings.instagram ? (
                <Channel icon={Instagram} title="Instagram" href={instagramUrl(settings.instagram)} external>
                  @{settings.instagram.replace(/^@/, "")}
                </Channel>
              ) : null}
            </div>
          </div>
          <div className="rounded-2xl bg-card p-6 text-card-foreground shadow-2xl sm:p-9">
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Envie uma mensagem</h2>
            <p className="mb-6 mt-1.5 text-sm text-muted-foreground">Os campos marcados com * são obrigatórios.</p>
            <ContactForm />
          </div>
        </div>
      </section>
      {settings.address ? (
        <section aria-label="Mapa da localização" className="bg-secondary">
          <iframe
            title="Localização da CSR Contabilidade no mapa"
            src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
            loading="lazy"
            sandbox="allow-scripts allow-popups"
            referrerPolicy="no-referrer-when-downgrade"
            className="block h-80 w-full border-0 grayscale md:h-[26rem]"
          />
        </section>
      ) : null}
    </PublicShell>
  );
}

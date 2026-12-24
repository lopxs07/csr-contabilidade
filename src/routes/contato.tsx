import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Clock3, Instagram, Mail, MapPin, MessageCircle, Phone, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { ContactForm } from "@/components/contact-form";
import { PublicShell } from "@/components/public-site";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { instagramUrl, pageHead } from "@/lib/content";
import { images } from "@/lib/images";
import { siteQuery } from "@/lib/site.functions";

export const Route = createFileRoute("/contato")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: () => pageHead("Contato", "Entre em contato com a CSR Contabilidade e conte como podemos ajudar seu negócio."),
  component: ContactPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Channel({ icon: Icon, title, href, external = false, children }: { icon: LucideIcon; title: string; href?: string; external?: boolean; children: ReactNode }) {
  const body = (
    <>
      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="size-5" strokeWidth={1.6} aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <strong className="block text-sm font-bold">{title}</strong>
        <span className="mt-1 block whitespace-pre-line break-words text-sm leading-6 text-muted-foreground">{children}</span>
      </span>
    </>
  );
  return href ? (
    <a href={href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})} className="flex items-start gap-4 rounded-xl p-2 hover:bg-secondary">{body}</a>
  ) : <div className="flex items-start gap-4 p-2">{body}</div>;
}

function ContactPage() {
  const { data } = useSuspenseQuery(siteQuery);
  const { settings } = data;
  const whatsapp = settings.whatsapp.replace(/\D/g, "");
  const mapQuery = encodeURIComponent(settings.address);

  return (
    <PublicShell settings={settings}>
      <section className="relative isolate overflow-hidden bg-graphite text-primary-foreground">
        <div className="fine-grid absolute inset-0" aria-hidden="true" />
        <div className="page-orb" aria-hidden="true" />
        <div className="site-container relative py-16 md:py-24">
          <p className="eyebrow text-primary-foreground/55">Contato</p>
          <h1 className="display-title mt-6 max-w-3xl text-4xl sm:text-5xl md:text-6xl">Vamos conversar sobre o seu negócio.</h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-primary-foreground/70 md:text-lg">Conte o que você precisa. Estamos prontos para atender com agilidade, clareza e profissionalismo.</p>
        </div>
      </section>

      <section className="bg-paper py-16 md:py-24">
        <div className="site-container grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div className="grid gap-6">
            <div className="rounded-[1.75rem] border border-border bg-card p-6 sm:p-8">
              <p className="eyebrow text-primary">Canais de atendimento</p>
              <h2 className="display-title mt-5 text-3xl">Escolha como falar com a CSR.</h2>
              <div className="mt-7 grid gap-3">
                {whatsapp ? <Channel icon={MessageCircle} title="WhatsApp" href={`https://wa.me/${whatsapp}`} external>Tire suas dúvidas de forma rápida.</Channel> : null}
                {settings.phone ? <Channel icon={Phone} title="Telefone" href={`tel:${settings.phone}`}>{settings.phone}</Channel> : null}
                {settings.email ? <Channel icon={Mail} title="E-mail" href={`mailto:${settings.email}`}>{settings.email}</Channel> : null}
                {settings.hours ? <Channel icon={Clock3} title="Horário de atendimento">{settings.hours}</Channel> : null}
                {settings.instagram ? <Channel icon={Instagram} title="Instagram" href={instagramUrl(settings.instagram)} external>@{settings.instagram.replace(/^@/, "")}</Channel> : null}
                {settings.address ? <Channel icon={MapPin} title="Nossa localização" href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} external>{settings.address}</Channel> : null}
              </div>
            </div>
            <div className="photo-frame aspect-[16/7]">
              <img src={images.building} alt="Fachada de edifício corporativo moderno com estrutura de vidro azul" className="size-full object-cover" loading="lazy" />
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-border bg-card p-6 shadow-[0_25px_70px_-45px_rgb(10_31_68_/_40%)] sm:p-9">
            <p className="eyebrow text-primary">Envie uma mensagem</p>
            <h2 className="display-title mt-5 text-3xl">Como podemos ajudar?</h2>
            <p className="mb-7 mt-3 text-sm text-muted-foreground">Os campos marcados com * são obrigatórios.</p>
            <ContactForm />
          </div>
        </div>
      </section>

    </PublicShell>
  );
}

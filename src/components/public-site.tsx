import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Instagram,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  X,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { ThemeToggle } from "@/components/theme-provider";
import { BrandLogo } from "@/components/brand-logo";
import { instagramUrl, navigation, type Settings } from "@/lib/content";
import { siteQuery } from "@/lib/site.functions";

function Brand({ onDark = false }: { onDark?: boolean }) {
  return <BrandLogo onDark={onDark} className={onDark ? "h-16 sm:h-20" : "h-12 sm:h-14"} />;
}

export function PublicShell({ settings, children }: { settings: Settings; children: ReactNode }) {
  const { data: siteData } = useSuspenseQuery(siteQuery);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    const sections = document.querySelectorAll<HTMLElement>("#conteudo-principal > section");
    if (!("IntersectionObserver" in window) || sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    sections.forEach((section, index) => {
      if (index > 0) section.classList.add("reveal-on-scroll");
      if (index > 0) observer.observe(section);
      else section.classList.add("is-visible");
    });

    return () => observer.disconnect();
  }, []);

  const whatsapp = settings.whatsapp.replace(/\D/g, "");
  const specialistClass =
    "items-center gap-2.5 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90";

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <a
        href="#conteudo-principal"
        className="fixed left-4 top-3 z-[100] -translate-y-24 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground focus:translate-y-0"
      >
        Ir para o conteúdo
      </a>

      <div className="hidden bg-graphite text-primary-foreground md:block">
        <div className="site-container flex h-9 items-center justify-between text-[0.68rem] tracking-wide text-primary-foreground/65">
          <span className="inline-flex items-center gap-2">
            <MapPin className="size-3.5" aria-hidden="true" /> Horizonte, Ceará
          </span>
          <span>Experiência, proximidade e clareza para o seu negócio.</span>
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-border/80 bg-background/95 backdrop-blur-md">
        <div className="site-container grid h-20 grid-cols-[minmax(0,1fr)_auto] items-center gap-5 lg:grid-cols-[1fr_auto_1fr]">
          <Link
            to="/"
            aria-label="CSR Contabilidade — Início"
            className="w-fit rounded-xl"
            onClick={() => setMenuOpen(false)}
          >
            <Brand />
          </Link>

          <nav aria-label="Navegação principal" className="hidden items-center gap-1 lg:flex">
            {navigation.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                activeProps={{ className: "bg-secondary text-primary" }}
                inactiveProps={{ className: "text-muted-foreground hover:bg-paper hover:text-foreground" }}
                className="rounded-lg px-3.5 py-2.5 text-[0.82rem] font-semibold"
              >
                {item.name}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center justify-end gap-3 lg:flex">
            <ThemeToggle />
            {whatsapp ? (
              <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className={`inline-flex ${specialistClass}`}>
                <MessageCircle className="size-4" aria-hidden="true" /> Fale conosco
              </a>
            ) : (
              <Link to="/contato" className={`inline-flex ${specialistClass}`}>
                <MessageCircle className="size-4" aria-hidden="true" /> Fale conosco
              </Link>
            )}
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle />
            <button
              type="button"
              className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-card"
              aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((value) => !value)}
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <nav aria-label="Navegação móvel" className="border-t border-border bg-background lg:hidden">
            <div className="site-container flex flex-col py-4">
              {navigation.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  activeOptions={{ exact: item.to === "/" }}
                  activeProps={{ className: "bg-secondary text-primary" }}
                  inactiveProps={{ className: "text-muted-foreground" }}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-4 py-3.5 text-base font-semibold"
                >
                  {item.name}
                </Link>
              ))}
              <Link to="/contato" onClick={() => setMenuOpen(false)} className={`mt-3 flex justify-center ${specialistClass}`}>
                <MessageCircle className="size-4" aria-hidden="true" /> Fale conosco
              </Link>
            </div>
          </nav>
        ) : null}
      </header>

      {siteData.connectionPending ? (
        <div role="status" className="border-b border-border bg-secondary px-4 py-2 text-center text-xs text-muted-foreground">
          Conexão pendente · exibindo somente o conteúdo inicial do projeto enviado. Dados atuais e envios aguardam configuração.
        </div>
      ) : null}

      <main id="conteudo-principal" className="flex-1">
        {children}
      </main>

      <footer className="csr-footer text-primary-foreground">
        <div className="site-container relative z-10 grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.65fr_1fr_1fr] lg:py-20">
          <div>
            <Link to="/" className="inline-flex rounded-xl" aria-label="CSR Contabilidade — Início">
              <Brand onDark />
            </Link>
            <p className="mt-6 max-w-xs text-sm leading-7 text-primary-foreground/65">{settings.footer}</p>
            <p className="mt-6 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-primary-foreground/35">
              Contabilidade · Horizonte · Ceará
            </p>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary-foreground/40">Navegação</p>
            <div className="mt-5 flex flex-col items-start gap-3">
              {navigation.map((item) => (
                <Link key={item.to} to={item.to} className="text-sm text-primary-foreground/70 hover:text-primary-foreground">
                  {item.name}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary-foreground/40">Contato</p>
            <div className="mt-5 space-y-3 text-sm text-primary-foreground/70">
              {settings.email ? (
                <a href={`mailto:${settings.email}`} className="flex min-w-0 items-center gap-2.5 hover:text-primary-foreground">
                  <Mail className="size-4 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 break-words">{settings.email}</span>
                </a>
              ) : null}
              {settings.phone ? (
                <a href={`tel:${settings.phone}`} className="flex items-center gap-2.5 hover:text-primary-foreground">
                  <Phone className="size-4 shrink-0" aria-hidden="true" /> {settings.phone}
                </a>
              ) : null}
              <div className="flex gap-2.5 pt-2">
                {settings.instagram ? (
                  <a
                    href={instagramUrl(settings.instagram)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Instagram @${settings.instagram.replace(/^@/, "")}`}
                    className="inline-flex size-10 items-center justify-center rounded-xl border border-primary-foreground/20 hover:bg-primary-foreground hover:text-primary"
                  >
                    <Instagram className="size-4" aria-hidden="true" />
                  </a>
                ) : null}
                {whatsapp ? (
                  <a
                    href={`https://wa.me/${whatsapp}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="WhatsApp"
                    className="inline-flex size-10 items-center justify-center rounded-xl border border-primary-foreground/20 hover:bg-primary-foreground hover:text-primary"
                  >
                    <MessageCircle className="size-4" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary-foreground/40">Endereço</p>
            {settings.address ? (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`}
                target="_blank"
                rel="noreferrer"
                aria-label={`${settings.address} — abrir no Google Maps (nova aba)`}
                className="mt-5 flex cursor-pointer gap-2.5 rounded-md text-sm leading-7 text-primary-foreground/70 underline-offset-4 transition-colors hover:text-primary-foreground hover:underline"
              >
                <MapPin className="mt-1 size-4 shrink-0" aria-hidden="true" /> <span>{settings.address}</span>
              </a>
            ) : null}
          </div>
        </div>

        <div className="relative z-10 border-t border-primary-foreground/10">
          <div className="site-container flex flex-col gap-2 py-5 text-xs text-primary-foreground/45 sm:flex-row sm:items-center sm:justify-between">
            <p>© CSR Contabilidade. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function PageIntro({
  eyebrow = "CSR Contabilidade",
  title,
  description,
  image,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  image?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-graphite text-primary-foreground">
      {image ? <img src={image} alt="" className="absolute inset-0 -z-30 size-full object-cover" fetchPriority="high" /> : null}
      <div className={`absolute inset-0 -z-20 ${image ? "bg-graphite/90" : "bg-linear-to-br from-graphite via-graphite to-graphite-soft"}`} aria-hidden="true" />
      <div className="fine-grid absolute inset-0 -z-10" aria-hidden="true" />
      <div className="page-orb" aria-hidden="true" />
      <div className="pointer-events-none absolute right-[6%] top-1/2 hidden -translate-y-1/2 font-display text-[11rem] font-bold tracking-[-0.08em] text-white/[0.035] xl:block" aria-hidden="true">
        CSR
      </div>
      <div className="site-container relative py-16 md:py-24">
        {children}
        <p className="eyebrow text-primary-foreground/55">{eyebrow}</p>
        <h1 className="display-title mt-6 max-w-4xl text-4xl sm:text-5xl md:text-6xl">{title}</h1>
        {description ? <p className="mt-6 max-w-2xl text-base leading-8 text-primary-foreground/70 md:text-lg">{description}</p> : null}
      </div>
      <div className="absolute bottom-0 left-0 h-1 w-32 bg-primary" aria-hidden="true" />
    </section>
  );
}

export function SectionHeading({ eyebrow, title, description }: { eyebrow?: string; title: string; description?: string }) {
  return (
    <div className="max-w-2xl">
      {eyebrow ? <p className="eyebrow text-primary">{eyebrow}</p> : null}
      <h2 className="display-title mt-5 text-3xl sm:text-4xl">{title}</h2>
      {description ? <p className="mt-4 text-sm leading-7 text-muted-foreground md:text-base">{description}</p> : null}
    </div>
  );
}

export function ContactCta({ title = "Conte com a CSR", text = "Uma parceria sólida para o sucesso do seu negócio.", label = "Fale conosco" }: { title?: string; text?: string; label?: string } = {}) {
  return (
    <section className="py-16 md:py-24">
      <div className="site-container">
        <div className="fine-grid relative overflow-hidden rounded-[2rem] bg-graphite px-7 py-10 text-primary-foreground shadow-2xl sm:px-10 lg:px-14 lg:py-14">
          <div className="page-orb" aria-hidden="true" />
          <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div>
              <p className="eyebrow text-primary-foreground/50">Próximo passo</p>
              <h2 className="display-title mt-5 max-w-2xl text-3xl sm:text-4xl">{title}</h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-primary-foreground/65">{text}</p>
            </div>
            <Link to="/contato" className="silver-button inline-flex w-fit shrink-0 items-center gap-3 rounded-xl px-6 py-4 text-sm font-semibold">
              {label} <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

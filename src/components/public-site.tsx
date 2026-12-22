import { Link } from "@tanstack/react-router";
import { ArrowRight, Handshake, Instagram, Mail, MapPin, Menu, MessageCircle, Phone, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { images } from "@/lib/images";
import { instagramUrl, navigation, type Settings } from "@/lib/content";

function Brand({ inverted = false }: { inverted?: boolean }) {
  return (
    <img
      src={images.logo}
      alt="CSR Contabilidade"
      width={1200}
      height={394}
      className={`h-14 w-auto object-contain sm:h-16 ${inverted ? "invert" : ""}`}
    />
  );
}

export function PublicShell({ settings, children }: { settings: Settings; children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    const sections = document.querySelectorAll<HTMLElement>(
      "#conteudo-principal > section"
    );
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
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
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
    "items-center gap-2.5 rounded-lg bg-graphite px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-graphite-soft";

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <a
        href="#conteudo-principal"
        className="fixed left-4 top-3 z-[100] -translate-y-24 rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-foreground focus:translate-y-0"
      >
        Ir para o conteúdo
      </a>
      <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur-md">
        <div className="site-container grid h-20 grid-cols-[minmax(0,1fr)_auto] items-center gap-6 lg:grid-cols-[1fr_auto_1fr]">
          <Link
            to="/"
            aria-label="CSR Contabilidade — Início"
            className="w-fit"
            onClick={() => setMenuOpen(false)}
          >
            <Brand />
          </Link>
          <nav aria-label="Navegação principal" className="hidden items-center gap-9 lg:flex">
            {navigation.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                activeProps={{ className: "text-foreground after:scale-x-100" }}
                inactiveProps={{ className: "text-muted-foreground" }}
                className="relative py-2 text-sm font-medium transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-center after:scale-x-0 after:rounded-full after:bg-graphite after:transition-transform hover:text-foreground"
              >
                {item.name}
              </Link>
            ))}
          </nav>
          <div className="hidden justify-end lg:flex">
            {whatsapp ? (
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex ${specialistClass}`}
              >
                <MessageCircle className="size-4" aria-hidden="true" /> Fale com um especialista
              </a>
            ) : (
              <Link to="/contato" className={`inline-flex ${specialistClass}`}>
                <MessageCircle className="size-4" aria-hidden="true" /> Fale com um especialista
              </Link>
            )}
          </div>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-lg border border-border lg:hidden"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((value) => !value)}
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
        {menuOpen ? (
          <nav aria-label="Navegação móvel" className="border-t border-border bg-card lg:hidden">
            <div className="site-container flex flex-col py-3">
              {navigation.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  activeOptions={{ exact: item.to === "/" }}
                  activeProps={{ className: "bg-paper text-foreground" }}
                  inactiveProps={{ className: "text-muted-foreground" }}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-4 py-3.5 text-base font-semibold"
                >
                  {item.name}
                </Link>
              ))}
              <Link
                to="/contato"
                onClick={() => setMenuOpen(false)}
                className={`mt-3 flex justify-center ${specialistClass}`}
              >
                <MessageCircle className="size-4" aria-hidden="true" /> Fale com um especialista
              </Link>
            </div>
          </nav>
        ) : null}
      </header>

      <main id="conteudo-principal" className="flex-1">
        {children}
      </main>

      <footer className="bg-graphite text-primary-foreground">
        <div className="site-container grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.7fr_1fr_1fr]">
          <div>
            <Brand inverted />
            <p className="mt-5 max-w-xs text-sm leading-6 text-primary-foreground/65">{settings.footer}</p>
          </div>
          <div>
            <p className="text-sm font-bold">Navegação</p>
            <div className="mt-4 flex flex-col items-start gap-2.5">
              {navigation.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="text-sm text-primary-foreground/70 transition-colors hover:text-primary-foreground"
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-bold">Contato</p>
            <div className="mt-4 space-y-3 text-sm text-primary-foreground/70">
              {settings.email ? (
                <a
                  href={`mailto:${settings.email}`}
                  className="flex min-w-0 items-center gap-2.5 hover:text-primary-foreground"
                >
                  <Mail className="size-4 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 break-words">{settings.email}</span>
                </a>
              ) : null}
              {settings.phone ? (
                <a href={`tel:${settings.phone}`} className="flex items-center gap-2.5 hover:text-primary-foreground">
                  <Phone className="size-4 shrink-0" aria-hidden="true" /> {settings.phone}
                </a>
              ) : null}
              <div className="flex gap-2.5 pt-1">
                {settings.instagram ? (
                  <a
                    href={instagramUrl(settings.instagram)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Instagram @${settings.instagram.replace(/^@/, "")}`}
                    className="inline-flex size-10 items-center justify-center rounded-full border border-primary-foreground/25 transition-colors hover:bg-primary-foreground hover:text-graphite"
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
                    className="inline-flex size-10 items-center justify-center rounded-full border border-primary-foreground/25 transition-colors hover:bg-primary-foreground hover:text-graphite"
                  >
                    <MessageCircle className="size-4" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            </div>
          </div>
          <div>
            <p className="text-sm font-bold">Endereço</p>
            {settings.address ? (
              <p className="mt-4 flex gap-2.5 text-sm leading-6 text-primary-foreground/70">
                <MapPin className="mt-1 size-4 shrink-0" aria-hidden="true" /> {settings.address}
              </p>
            ) : null}
          </div>
        </div>
        <div className="border-t border-primary-foreground/10">
          <div className="site-container flex flex-col gap-2 py-5 text-xs text-primary-foreground/50 sm:flex-row sm:items-center sm:justify-between">
            <p>© CSR Contabilidade. Todos os direitos reservados.</p>
            <Link to="/admin/login" className="transition-colors hover:text-primary-foreground">
              Área administrativa
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function PageIntro({
  eyebrow,
  title,
  description,
  image = images.building,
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
      <img
        src={image}
        alt=""
        className="absolute inset-0 -z-20 size-full object-cover grayscale"
        fetchPriority="high"
      />
      <div className="banner-overlay absolute inset-0 -z-10" aria-hidden="true" />
      <div className="site-container py-14 md:py-20">
        {children}
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-foreground/60">{eyebrow}</p>
        ) : null}
        <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl md:text-5xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-4 max-w-2xl text-base leading-7 text-primary-foreground/75">{description}</p>
        ) : null}
      </div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="max-w-2xl">
      {eyebrow ? (
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">{eyebrow}</p>
      ) : null}
      <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
      {description ? <p className="mt-3 text-sm leading-7 text-muted-foreground">{description}</p> : null}
    </div>
  );
}

export function ContactCta({
  title = "Conte com a CSR",
  text = "Uma parceria sólida para o sucesso do seu negócio.",
  label = "Fale conosco",
}: { title?: string; text?: string; label?: string } = {}) {
  return (
    <section className="pb-16 md:pb-20">
      <div className="site-container">
        <div className="flex flex-col items-start gap-6 rounded-2xl border border-border bg-linear-to-r from-paper to-secondary p-7 sm:flex-row sm:items-center sm:p-10">
          <span className="inline-flex size-16 shrink-0 items-center justify-center rounded-2xl bg-graphite text-primary-foreground">
            <Handshake className="size-8" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
            <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{text}</p>
          </div>
          <Link
            to="/contato"
            className="inline-flex shrink-0 items-center gap-2.5 rounded-lg bg-graphite px-6 py-3.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-graphite-soft"
          >
            {label} <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

import { Check } from "lucide-react";
import type { ReactNode } from "react";

import type { PageSection } from "@/lib/service-content";

const lines = (value: string) => value.split("\n").map((line) => line.trim()).filter(Boolean);
const pair = (line: string) => {
  const [head = "", ...rest] = line.split("|");
  return [head.trim(), rest.join("|").trim()] as const;
};
const muted = "text-sm leading-7 text-muted-foreground";

function Items({ layout, items, dark = false }: { layout: PageSection["layout"]; items: string[]; dark?: boolean }) {
  if (!items.length) return null;
  const itemText = dark ? "text-primary-foreground/75" : "text-muted-foreground";

  if (layout === "perguntas") {
    return (
      <div className="mt-7 divide-y divide-border border-y border-border">
        {items.map((item, i) => {
          const [question, answer] = pair(item);
          return (
            <details key={i} className="group py-5">
              <summary className="cursor-pointer list-none font-bold marker:hidden">{question}</summary>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{answer}</p>
            </details>
          );
        })}
      </div>
    );
  }

  if (layout === "etapas") {
    return (
      <ol className="mt-8 grid gap-5 md:grid-cols-2">
        {items.map((item, i) => {
          const [head, body] = pair(item);
          return (
            <li key={i} className="flex gap-4 rounded-2xl border border-border bg-card p-5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary font-display text-sm font-bold text-primary-foreground">{String(i + 1).padStart(2, "0")}</span>
              <div><h3 className="font-bold">{head}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p></div>
            </li>
          );
        })}
      </ol>
    );
  }

  if (layout === "cartoes") {
    return (
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {items.map((item, i) => {
          const [head, body] = pair(item);
          return (
            <li key={i} className={`rounded-2xl border p-6 ${dark ? "border-primary-foreground/15 bg-primary-foreground/5" : "border-border bg-card"}`}>
              <span className={`font-display text-xs font-bold ${dark ? "text-primary-foreground/40" : "text-primary/50"}`}>0{i + 1}</span>
              <h3 className="mt-4 font-bold">{head}</h3>
              <p className={`mt-2 text-sm leading-7 ${itemText}`}>{body}</p>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <ul className="mt-7 grid gap-4 sm:grid-cols-2">
      {items.map((item, i) => (
        <li key={i} className={`flex items-start gap-3 text-sm leading-7 ${itemText}`}>
          <span className={`mt-1 inline-flex size-5 shrink-0 items-center justify-center rounded-full ${dark ? "bg-primary-foreground/10 text-primary-foreground" : "bg-secondary text-primary"}`}>
            <Check className="size-3" aria-hidden="true" />
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
}

// Cada bloco é uma <section> filha direta do conteúdo principal, como exige a animação de rolagem do PublicShell.
function Block({ index, first, last, children }: { index: number; first: boolean; last: boolean; children: ReactNode }) {
  return <section id={`secao-${index + 1}`} className={`site-container scroll-mt-28 ${first ? "pt-14 md:pt-20" : ""} ${last ? "pb-14 md:pb-20" : "pb-12"}`}><div className="max-w-6xl">{children}</div></section>;
}

export function ServiceSections({ sections, extra }: { sections: PageSection[]; extra: string }) {
  const total = sections.length + (extra ? 1 : 0);
  if (!total) return <div className="pt-12" />;

  return (
    <>
      {sections.map((section, i) => {
        const dark = section.layout === "destaque";
        return (
          <Block key={i} index={i} first={i === 0} last={i === total - 1}>
            <div className={dark ? "fine-grid relative overflow-hidden rounded-[2rem] bg-graphite p-7 text-primary-foreground sm:p-10" : section.layout === "lista" ? "rounded-[2rem] border border-border bg-paper p-7 sm:p-10" : undefined}>
              {dark ? <div className="page-orb" aria-hidden="true" /> : null}
              <div className="relative">
                {section.title ? (
                  <p className={`mb-4 font-display text-xs font-bold tracking-[0.18em] ${dark ? "text-primary-foreground/45" : "text-primary/60"}`}>
                    {String(i + 1).padStart(2, "0")} <span aria-hidden="true">/</span> {String(sections.length).padStart(2, "0")}
                  </p>
                ) : null}
                {section.title ? <h2 className="display-title max-w-3xl text-3xl sm:text-4xl">{section.title}</h2> : null}
                {section.text ? <p className={`mt-5 max-w-4xl whitespace-pre-line text-base leading-8 ${dark ? "text-primary-foreground/75" : "text-muted-foreground"}`}>{section.text}</p> : null}
                <Items layout={section.layout} items={lines(section.items)} dark={dark} />
              </div>
            </div>
          </Block>
        );
      })}
      {extra ? (
        <Block index={sections.length} first={!sections.length} last>
          <p className="whitespace-pre-line rounded-r-2xl border-l-4 border-primary bg-secondary px-6 py-5 text-sm leading-7 text-muted-foreground">{extra}</p>
        </Block>
      ) : null}
    </>
  );
}

import { Check } from "lucide-react";
import type { ReactNode } from "react";

import type { PageSection } from "@/lib/service-content";

const lines = (value: string) => value.split("\n").map((line) => line.trim()).filter(Boolean);
const pair = (line: string) => {
  const [head = "", ...rest] = line.split("|");
  return [head.trim(), rest.join("|").trim()] as const;
};
const muted = "text-sm leading-6 text-muted-foreground";

function Items({ layout, items }: { layout: PageSection["layout"]; items: string[] }) {
  if (!items.length) return null;
  if (layout === "perguntas")
    return (
      <div className="mt-6 divide-y divide-border border-y border-border">
        {items.map((item, i) => {
          const [question, answer] = pair(item);
          return (
            <details key={i} className="py-4">
              <summary className="cursor-pointer font-bold">{question}</summary>
              <p className={`mt-2 ${muted}`}>{answer}</p>
            </details>
          );
        })}
      </div>
    );
  if (layout === "etapas")
    return (
      <ol className="mt-6 space-y-5">
        {items.map((item, i) => {
          const [head, body] = pair(item);
          return (
            <li key={i} className="flex gap-4">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-graphite text-sm font-bold text-primary-foreground">{i + 1}</span>
              <div>
                <h3 className="font-bold">{head}</h3>
                <p className={muted}>{body}</p>
              </div>
            </li>
          );
        })}
      </ol>
    );
  if (layout === "cartoes")
    return (
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {items.map((item, i) => {
          const [head, body] = pair(item);
          return (
            <li key={i} className="rounded-2xl border border-border bg-card p-6">
              <h3 className="font-bold">{head}</h3>
              <p className={`mt-2 ${muted}`}>{body}</p>
            </li>
          );
        })}
      </ul>
    );
  return (
    <ul className="mt-6 grid gap-3 sm:grid-cols-2">
      {items.map((item, i) => (
        <li key={i} className={`flex items-start gap-3 ${muted}`}>
          <Check className="mt-1 size-4 shrink-0" aria-hidden="true" />
          {item}
        </li>
      ))}
    </ul>
  );
}

// Cada bloco é uma <section> filha direta do conteúdo principal, como exige a animação de rolagem do PublicShell.
function Block({ first, last, children }: { first: boolean; last: boolean; children: ReactNode }) {
  return (
    <section className={`site-container ${first ? "pt-12 md:pt-16" : ""} ${last ? "pb-12 md:pb-16" : "pb-12"}`}>
      <div className="max-w-4xl">{children}</div>
    </section>
  );
}

export function ServiceSections({ sections, extra }: { sections: PageSection[]; extra: string }) {
  const total = sections.length + (extra ? 1 : 0);
  if (!total) return <div className="pt-12" />;
  return (
    <>
      {sections.map((section, i) => {
        const dark = section.layout === "destaque";
        return (
          <Block key={i} first={i === 0} last={i === total - 1}>
            <div className={dark ? "rounded-2xl bg-graphite p-7 text-primary-foreground sm:p-9" : section.layout === "lista" ? "rounded-2xl border border-border bg-paper p-6 sm:p-8" : undefined}>
              {section.title ? <h2 className="text-2xl font-bold tracking-tight">{section.title}</h2> : null}
              {section.text ? <p className={`mt-3 whitespace-pre-line text-base leading-8 ${dark ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{section.text}</p> : null}
              <Items layout={section.layout} items={lines(section.items)} />
            </div>
          </Block>
        );
      })}
      {extra ? (
        <Block first={!sections.length} last>
          <p className="whitespace-pre-line border-l-2 border-graphite pl-5 text-sm leading-7 text-muted-foreground">{extra}</p>
        </Block>
      ) : null}
    </>
  );
}

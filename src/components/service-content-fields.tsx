import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { pageContentSchema, sectionLayouts, type PageContent, type PageSection } from "@/lib/service-content";

const empty: PageContent = { headline: "", subtitle: "", sections: [], extra: "", closingTitle: "", closingText: "" };

function Field({ id, label, value, max, rows, onChange }: { id: string; label: string; value: string; max: number; rows?: number; onChange: (value: string) => void }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {rows ? (
        <Textarea id={id} rows={rows} maxLength={max} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <Input id={id} maxLength={max} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  );
}

export function ServiceContentFields({ value, onChange }: { value: PageContent | null; onChange: (value: PageContent) => void }) {
  if (!value)
    return (
      <Button type="button" variant="outline" onClick={() => onChange(empty)}>
        Personalizar a página deste serviço
      </Button>
    );
  const set = (patch: Partial<PageContent>) => onChange({ ...value, ...patch });
  const setSection = (index: number, patch: Partial<PageSection>) => set({ sections: value.sections.map((section, i) => (i === index ? { ...section, ...patch } : section)) });
  const move = (from: number, to: number) => {
    const sections = [...value.sections];
    sections.splice(to, 0, ...sections.splice(from, 1));
    set({ sections });
  };

  return (
    <section className="grid gap-5 rounded-2xl border border-border bg-paper p-5 sm:p-6">
      <div>
        <h3 className="text-xs font-bold uppercase tracking-[0.16em]">Página do serviço</h3>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Campos vazios não aparecem no site. Em cartões, etapas e perguntas, escreva um item por linha no formato: Título | Descrição.
        </p>
      </div>
      <Field id="page-headline" label="Título principal da página" max={200} value={value.headline} onChange={(headline) => set({ headline })} />
      <Field id="page-subtitle" label="Subtítulo ou chamada" max={500} rows={2} value={value.subtitle} onChange={(subtitle) => set({ subtitle })} />
      {value.sections.map((section, i) => (
        <fieldset key={i} className="grid min-w-0 gap-4 rounded-xl border border-border bg-card p-4">
          <legend className="px-1 text-xs font-bold">Seção {i + 1}</legend>
          <div className="grid gap-2">
            <Label htmlFor={`section-${i}-layout`}>Formato</Label>
            <select id={`section-${i}-layout`} className="h-10 border border-input bg-background px-3 text-sm" value={section.layout} onChange={(e) => setSection(i, { layout: pageContentSchema.shape.sections.element.shape.layout.parse(e.target.value) })}>
              {Object.entries(sectionLayouts).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
          <Field id={`section-${i}-title`} label={`Título da seção ${i + 1}`} max={200} value={section.title} onChange={(title) => setSection(i, { title })} />
          <Field id={`section-${i}-text`} label={`Texto da seção ${i + 1}`} max={5000} rows={4} value={section.text} onChange={(text) => setSection(i, { text })} />
          <Field id={`section-${i}-items`} label={`Itens da seção ${i + 1} (um por linha)`} max={5000} rows={5} value={section.items} onChange={(items) => setSection(i, { items })} />
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" disabled={i === 0} onClick={() => move(i, i - 1)}>Subir</Button>
            <Button type="button" variant="outline" size="sm" disabled={i === value.sections.length - 1} onClick={() => move(i, i + 1)}>Descer</Button>
            <Button type="button" variant="outline" size="sm" onClick={() => set({ sections: value.sections.filter((_, n) => n !== i) })}>Remover seção</Button>
          </div>
        </fieldset>
      ))}
      <Button type="button" variant="outline" disabled={value.sections.length >= 12} onClick={() => set({ sections: [...value.sections, { layout: "texto", title: "", text: "", items: "" }] })}>
        Adicionar seção
      </Button>
      <Field id="page-extra" label="Texto complementar (opcional)" max={3000} rows={3} value={value.extra} onChange={(extra) => set({ extra })} />
      <Field id="page-closing-title" label="Título do encerramento" max={200} value={value.closingTitle} onChange={(closingTitle) => set({ closingTitle })} />
      <Field id="page-closing-text" label="Texto do encerramento" max={1000} rows={2} value={value.closingText} onChange={(closingText) => set({ closingText })} />
    </section>
  );
}

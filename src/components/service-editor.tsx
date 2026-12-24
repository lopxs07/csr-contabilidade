import { useEffect, useState, type FormEvent, type ReactNode } from "react";

import { parseError, type AdminSaveInput } from "@/components/admin-forms";
import { ServiceContentFields } from "@/components/service-content-fields";
import { ServiceIcon } from "@/components/service-card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { safeImage, slugify, type Service } from "@/lib/content";
import { defaultContent, readStored, resolveContent } from "@/lib/service-content";
import { adminSaveSchema, cleanSlugInput, slugPattern } from "@/lib/validation";

type SaveInput = (input: AdminSaveInput) => Promise<unknown>;
type ServiceValue = Extract<AdminSaveInput, { table: "services" }>["value"];
type FieldErrors = Record<string, string>;

const iconOptions = [
  { value: "briefcase", label: "Maleta" },
  { value: "scale", label: "Balança" },
  { value: "users", label: "Pessoas" },
  { value: "file-check", label: "Documento" },
  { value: "calculator", label: "Calculadora" },
  { value: "chart", label: "Gráfico" },
] as const;

function toServiceIcon(value: string): ServiceValue["icon"] {
  return iconOptions.find((option) => option.value === value)?.value ?? "briefcase";
}

const emptyService: ServiceValue = {
  slug: "",
  name: "",
  description: "",
  details: "",
  included: "",
  benefits: "",
  icon: "briefcase",
  image_url: "",
  published: false,
  position: 0,
};

const slugMessage = "Use apenas letras minúsculas, números e hífens, sem começar ou terminar com hífen.";

function FormSection({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="grid gap-5 rounded-2xl border border-border bg-paper p-5 sm:p-6">
      <div>
        <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-foreground">{title}</h3>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}

function FormField({ id, label, description, error, required, children }: { id: string; label: string; description: string; error?: string | undefined; required?: boolean; children: ReactNode }) {
  return (
    <div className="grid gap-2">
      <div className="grid gap-1">
        <Label htmlFor={id}>
          {label}
          {required ? <span className="text-destructive" aria-hidden="true"> *</span> : null}
        </Label>
        <p id={`${id}-description`} className="text-xs leading-5 text-muted-foreground">{description}</p>
      </div>
      {children}
      {error ? <p id={`${id}-error`} role="alert" className="text-xs font-medium text-destructive">{error}</p> : null}
    </div>
  );
}

function ImagePreview({ url }: { url: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <p className="border border-border bg-muted p-3 text-xs text-muted-foreground">Não foi possível carregar a imagem deste endereço.</p>;
  }
  return (
    <div className="overflow-hidden border border-border bg-muted">
      <img src={url} alt="Prévia da imagem de destaque" className="aspect-[16/7] w-full object-cover" onError={() => setFailed(true)} />
    </div>
  );
}

const contentLabels: Record<string, string> = { headline: "título principal", subtitle: "subtítulo", sections: "seções", extra: "texto complementar", closingTitle: "título do encerramento", closingText: "texto do encerramento", title: "título", text: "texto", items: "itens", layout: "formato" };

function contentError(path: PropertyKey[], message: string) {
  const [, , field, index, key] = path;
  const where = typeof index === "number" ? `Seção ${index + 1}, ${contentLabels[String(key)] ?? "conteúdo"}` : `Página do serviço, ${contentLabels[String(field)] ?? "conteúdo"}`;
  return `${where}: ${message}`;
}

export function ServiceEditor({ service, open, onOpenChange, onSave, pageContentAvailable = true }: { service: Service | null; open: boolean; onOpenChange: (open: boolean) => void; onSave: SaveInput; pageContentAvailable?: boolean }) {
  const [form, setForm] = useState<ServiceValue>(emptyService);
  const [slugEdited, setSlugEdited] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setSaveError(null);
    setSlugEdited(false);
    setForm(service ? {
      id: service.id,
      slug: service.slug,
      name: service.name,
      description: service.description,
      details: service.details,
      included: service.included ?? "",
      benefits: service.benefits,
      icon: toServiceIcon(service.icon),
      image_url: service.image_url,
      published: service.published,
      position: service.position,
    } : emptyService);
  }, [open, service]);

  function update<K extends keyof ServiceValue>(key: K, value: ServiceValue[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => Object.fromEntries(Object.entries(current).filter(([field]) => field !== key)));
  }

  function checkSlug() {
    if (form.slug && !slugPattern.test(form.slug)) setErrors((current) => ({ ...current, slug: slugMessage }));
  }

  // Antes da migração, a coluna não vem do banco e não pode ser enviada.
  const needsMigration = !pageContentAvailable || Boolean(service && !("page_content" in service));
  const invalidStored = service?.page_content != null && !readStored(service.page_content);
  const shownContent = form.page_content ?? (service ? resolveContent(service.slug, service.page_content) : null);

  // page_content só é enviado quando editado, para não trocar o que está salvo pelo texto inicial.
  function valueToSave(): ServiceValue {
    const { page_content, included, ...value } = form;
    // Sem edição, mas com endereço novo: grava o texto inicial para a página não perdê-lo.
    const keepInitial = service && service.slug !== form.slug && service.page_content == null ? defaultContent[service.slug] : undefined;
    const content = needsMigration || invalidStored ? undefined : (page_content ?? keepInitial);
    return {
      ...value,
      ...(content === undefined ? {} : { page_content: content }),
      ...(service && !("included" in service) ? {} : { included }),
    };
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = adminSaveSchema.safeParse({ table: "services", value: valueToSave() });
    if (!parsed.success) {
      const found: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[1];
        if (typeof field === "string" && !(field in found)) found[field] = issue.message;
      }
      if ("slug" in found) found["slug"] = form.slug ? slugMessage : "Informe a URL amigável do serviço.";
      setErrors(found);
      const issue = parsed.error.issues.find((item) => item.path[1] === "page_content");
      setSaveError(issue ? contentError(issue.path, issue.message) : "Revise os campos destacados antes de salvar.");
      const first = Object.keys(found)[0];
      if (first) document.getElementById(`service-${first}`)?.focus();
      return;
    }
    setBusy(true);
    setSaveError(null);
    try {
      await onSave(parsed.data);
      onOpenChange(false);
    } catch (cause) {
      setSaveError(parseError(cause));
    } finally {
      setBusy(false);
    }
  }

  const previewUrl = safeImage(form.image_url);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto rounded-2xl p-5 sm:p-8">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl font-normal">{service ? "Editar serviço" : "Novo serviço"}</DialogTitle>
          <DialogDescription>Cada campo aparece em um lugar diferente do site. Os itens marcados com * são obrigatórios.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="mt-3 grid gap-6">
          <FormSection title="Informações principais" description="Como o serviço é identificado nos cartões e no topo da página.">
            <FormField id="service-name" label="Nome do serviço" required description="Título exibido nos cartões e na página do serviço." error={errors["name"]}>
              <Input id="service-name" aria-required="true" aria-invalid={Boolean(errors["name"])} aria-describedby="service-name-description" maxLength={150} placeholder="Ex.: Planejamento Tributário" value={form.name} onChange={(event) => {
                update("name", event.target.value);
                if (!service && !slugEdited) update("slug", slugify(event.target.value));
              }} />
            </FormField>
            <FormField id="service-slug" label="URL amigável (slug)" required description={service ? "Endereço da página do serviço. Alterá-lo muda o link já divulgado." : "Endereço da página do serviço. É gerado a partir do nome e pode ser ajustado."} error={errors["slug"]}>
              <div className="flex items-stretch">
                <span className="inline-flex items-center border border-r-0 border-input bg-muted px-3 text-sm text-muted-foreground">/servicos/</span>
                <Input id="service-slug" aria-required="true" aria-invalid={Boolean(errors["slug"])} aria-describedby="service-slug-description" className="min-w-0" maxLength={160} placeholder="planejamento-tributario" value={form.slug} onBlur={checkSlug} onChange={(event) => {
                  setSlugEdited(true);
                  update("slug", cleanSlugInput(event.target.value));
                }} />
              </div>
            </FormField>
            <FormField id="service-description" label="Chamada principal" description="Uma frase curta que resume o valor do serviço. Aparece no cartão e abaixo do título." error={errors["description"]}>
              <Input id="service-description" aria-describedby="service-description-description" maxLength={200} placeholder="Ex.: Organize seus impostos e tome decisões com mais segurança." value={form.description} onChange={(event) => update("description", event.target.value)} />
            </FormField>
          </FormSection>

          <FormSection title="Conteúdo básico" description="Usado na página apenas quando o serviço não tem conteúdo personalizado (seção abaixo).">
            <FormField id="service-details" label="Descrição completa" description="Texto corrido que explica o serviço. Separe os parágrafos com uma linha em branco." error={errors["details"]}>
              <Textarea id="service-details" aria-describedby="service-details-description" rows={8} maxLength={15000} placeholder="Explique como funciona o serviço, o que a empresa oferece e como ele pode ajudar o cliente." value={form.details} onChange={(event) => update("details", event.target.value)} />
            </FormField>
            <div className="grid gap-5 md:grid-cols-2">
              <FormField id="service-included" label="O que está incluído" description="Atividades do serviço, uma por linha." error={errors["included"]}>
                <Textarea id="service-included" aria-describedby="service-included-description" rows={7} maxLength={5000} placeholder={"Análise da situação tributária\nAvaliação do regime tributário\nRevisão de obrigações fiscais"} value={form.included} onChange={(event) => update("included", event.target.value)} />
              </FormField>
              <FormField id="service-benefits" label="Principais benefícios" description="Vantagens para o cliente, uma por linha." error={errors["benefits"]}>
                <Textarea id="service-benefits" aria-describedby="service-benefits-description" rows={7} maxLength={5000} placeholder={"Maior controle financeiro\nMais segurança fiscal\nIdentificação de oportunidades de economia"} value={form.benefits} onChange={(event) => update("benefits", event.target.value)} />
              </FormField>
            </div>
          </FormSection>

          {needsMigration ? (
            <p role="status" className="border border-border bg-muted p-3 text-sm">Para editar a página personalizada, execute a migração 0001_service_page_content.sql no Supabase. Os demais campos podem ser salvos normalmente.</p>
          ) : invalidStored ? (
            <p role="alert" className="border border-destructive/30 p-3 text-sm text-destructive">O conteúdo salvo desta página está em um formato não reconhecido. Ele não será alterado ao salvar; peça ajuda técnica para revisá-lo no banco.</p>
          ) : (
            <ServiceContentFields value={shownContent} onChange={(value) => update("page_content", value)} />
          )}

          <FormSection title="Exibição e publicação" description="Aparência do serviço e se ele já está visível para os visitantes.">
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField id="service-icon" label="Ícone" description="Símbolo mostrado ao lado do nome do serviço.">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center border border-border bg-muted text-foreground">
                    <ServiceIcon name={form.icon} className="size-5" />
                  </span>
                  <Select value={form.icon} onValueChange={(value) => update("icon", toServiceIcon(value))}>
                    <SelectTrigger id="service-icon" aria-describedby="service-icon-description" className="min-w-0 flex-1 rounded-2xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {iconOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          <span className="flex items-center gap-2"><ServiceIcon name={option.value} className="size-4" />{option.label}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </FormField>
              <FormField id="service-position" label="Posição de exibição" description="Define a ordem dos serviços no site. Números menores aparecem primeiro." error={errors["position"]}>
                <Input id="service-position" type="number" inputMode="numeric" min={0} max={10000} aria-invalid={Boolean(errors["position"])} aria-describedby="service-position-description" value={form.position} onChange={(event) => update("position", Number(event.target.value))} />
              </FormField>
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border border-border bg-muted p-4">
              <div className="min-w-0">
                <Label htmlFor="service-published">Status de publicação</Label>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  <strong className="font-semibold text-foreground">{form.published ? "Publicado" : "Rascunho"}</strong>
                  {form.published ? ": visível para os visitantes do site." : ": visível somente aqui no painel."}
                </p>
              </div>
              <Switch id="service-published" checked={form.published} onCheckedChange={(value) => update("published", value)} />
            </div>
            <FormField id="service-image_url" label="Imagem de destaque (opcional)" description="Endereço de uma imagem que comece com https://. Deixe em branco se não houver." error={errors["image_url"]}>
              <Input id="service-image_url" type="url" aria-invalid={Boolean(errors["image_url"])} aria-describedby="service-image_url-description" maxLength={2000} placeholder="https://exemplo.com/imagem.jpg" value={form.image_url} onChange={(event) => update("image_url", event.target.value.trim())} />
              {previewUrl ? <ImagePreview key={previewUrl} url={previewUrl} /> : null}
            </FormField>
          </FormSection>

          {saveError ? <p role="alert" className="border border-destructive/30 p-3 text-sm text-destructive">{saveError}</p> : null}
          <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={busy}>{busy ? "Salvando..." : "Salvar serviço"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { z } from "zod";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { slugify, type Article, type Category, type Service, type Settings } from "@/lib/content";
import { adminSaveSchema } from "@/lib/validation";

export type AdminSaveInput = z.infer<typeof adminSaveSchema>;
type SaveInput = (input: AdminSaveInput) => Promise<unknown>;
type ServiceValue = Extract<AdminSaveInput, { table: "services" }>["value"];
type ArticleValue = Extract<AdminSaveInput, { table: "articles" }>["value"];
type SettingsValue = Extract<AdminSaveInput, { table: "site_settings" }>["value"];

const serviceIcons = ["scale", "users", "file-check", "calculator", "briefcase", "chart"] as const;
function toServiceIcon(value: string): ServiceValue["icon"] {
  return serviceIcons.find((icon) => icon === value) ?? "briefcase";
}

const emptyService: ServiceValue = {
  slug: "",
  name: "",
  description: "",
  details: "",
  benefits: "",
  icon: "briefcase",
  image_url: "",
  published: false,
  position: 0,
};

const emptyArticle: ArticleValue = {
  slug: "",
  title: "",
  excerpt: "",
  body: "",
  category_id: null,
  image_url: "",
  published: false,
  reading_minutes: 3,
  seo_title: "",
  seo_description: "",
};

function Field({ id, label, children, hint }: { id: string; label: string; children: ReactNode; hint?: string }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? <p className="text-xs leading-5 text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function parseError(error: unknown) {
  return error instanceof Error ? error.message : "Não foi possível salvar. Revise os campos e tente novamente.";
}

export function ServiceEditor({ service, open, onOpenChange, onSave }: { service: Service | null; open: boolean; onOpenChange: (open: boolean) => void; onSave: SaveInput }) {
  const [form, setForm] = useState<ServiceValue>(emptyService);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setForm(service ? {
      id: service.id,
      slug: service.slug,
      name: service.name,
      description: service.description,
      details: service.details,
      benefits: service.benefits,
      icon: toServiceIcon(service.icon),
      image_url: service.image_url,
      published: service.published,
      position: service.position,
    } : emptyService);
  }, [open, service]);

  function update<K extends keyof ServiceValue>(key: K, value: ServiceValue[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = adminSaveSchema.safeParse({ table: "services", value: form });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Revise os campos informados.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSave(parsed.data);
      onOpenChange(false);
    } catch (cause) {
      setError(parseError(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto rounded-xl p-6 sm:p-8">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl font-normal">{service ? "Editar serviço" : "Novo serviço"}</DialogTitle>
          <DialogDescription>Organize o conteúdo apresentado nas páginas públicas de serviços.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="mt-3 grid gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="service-name" label="Nome do serviço">
              <Input id="service-name" required maxLength={150} value={form.name} onChange={(event) => {
                update("name", event.target.value);
                if (!service) update("slug", slugify(event.target.value));
              }} />
            </Field>
            <Field id="service-slug" label="Endereço (slug)" hint="Use letras minúsculas, números e hífens.">
              <Input id="service-slug" required maxLength={160} value={form.slug} onChange={(event) => update("slug", event.target.value)} />
            </Field>
          </div>
          <Field id="service-description" label="Resumo">
            <Textarea id="service-description" rows={3} maxLength={1000} value={form.description} onChange={(event) => update("description", event.target.value)} />
          </Field>
          <Field id="service-details" label="Descrição completa">
            <Textarea id="service-details" rows={5} maxLength={15000} value={form.details} onChange={(event) => update("details", event.target.value)} />
          </Field>
          <Field id="service-benefits" label="Benefícios" hint="Escreva um benefício por linha.">
            <Textarea id="service-benefits" rows={4} maxLength={5000} value={form.benefits} onChange={(event) => update("benefits", event.target.value)} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-3">
            <Field id="service-icon" label="Ícone">
              <Select value={form.icon} onValueChange={(value) => update("icon", toServiceIcon(value))}>
                <SelectTrigger id="service-icon" className="rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="briefcase">Maleta</SelectItem><SelectItem value="scale">Balança</SelectItem>
                  <SelectItem value="users">Pessoas</SelectItem><SelectItem value="file-check">Documento</SelectItem>
                  <SelectItem value="calculator">Calculadora</SelectItem><SelectItem value="chart">Gráfico</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field id="service-position" label="Posição">
              <Input id="service-position" type="number" min={0} max={10000} value={form.position} onChange={(event) => update("position", Number(event.target.value))} />
            </Field>
            <div className="flex items-end gap-3 pb-2">
              <Switch id="service-published" checked={form.published} onCheckedChange={(value) => update("published", value)} />
              <Label htmlFor="service-published">Publicado</Label>
            </div>
          </div>
          <Field id="service-image" label="URL da imagem (opcional)" hint="Use uma imagem HTTPS ou um asset do projeto.">
            <Input id="service-image" type="url" maxLength={2000} value={form.image_url} onChange={(event) => update("image_url", event.target.value)} placeholder="https://" />
          </Field>
          {error ? <p role="alert" className="border border-destructive/30 p-3 text-sm text-destructive">{error}</p> : null}
          <div className="flex justify-end gap-3 border-t border-border pt-5">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={busy}>{busy ? "Salvando..." : "Salvar serviço"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ArticleEditor({ article, categories, open, onOpenChange, onSave }: { article: Article | null; categories: Category[]; open: boolean; onOpenChange: (open: boolean) => void; onSave: SaveInput }) {
  const [form, setForm] = useState<ArticleValue>(emptyArticle);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setForm(article ? {
      id: article.id,
      slug: article.slug,
      title: article.title,
      excerpt: article.excerpt,
      body: article.body,
      category_id: article.category_id,
      image_url: article.image_url,
      published: article.published,
      reading_minutes: article.reading_minutes,
      seo_title: article.seo_title,
      seo_description: article.seo_description,
    } : emptyArticle);
  }, [open, article]);

  function update<K extends keyof ArticleValue>(key: K, value: ArticleValue[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = adminSaveSchema.safeParse({ table: "articles", value: form });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Revise os campos informados.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSave(parsed.data);
      onOpenChange(false);
    } catch (cause) {
      setError(parseError(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto rounded-xl p-6 sm:p-8">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl font-normal">{article ? "Editar artigo" : "Novo artigo"}</DialogTitle>
          <DialogDescription>Rascunhos ficam visíveis somente no painel. A data de publicação é preservada nas próximas edições.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="mt-3 grid gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="article-title" label="Título">
              <Input id="article-title" required maxLength={200} value={form.title} onChange={(event) => {
                update("title", event.target.value);
                if (!article) update("slug", slugify(event.target.value));
              }} />
            </Field>
            <Field id="article-slug" label="Endereço (slug)">
              <Input id="article-slug" required maxLength={160} value={form.slug} onChange={(event) => update("slug", event.target.value)} />
            </Field>
          </div>
          <Field id="article-excerpt" label="Resumo">
            <Textarea id="article-excerpt" rows={3} maxLength={1000} value={form.excerpt} onChange={(event) => update("excerpt", event.target.value)} />
          </Field>
          <Field id="article-body" label="Conteúdo" hint="Separe os parágrafos com uma linha em branco.">
            <Textarea id="article-body" rows={12} maxLength={100000} value={form.body} onChange={(event) => update("body", event.target.value)} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-3">
            <Field id="article-category" label="Categoria">
              <Select value={form.category_id ?? "none"} onValueChange={(value) => update("category_id", value === "none" ? null : value)}>
                <SelectTrigger id="article-category" className="rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="none">Sem categoria</SelectItem>{categories.map((category) => <SelectItem key={category.id} value={category.id}>{category.name}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field id="article-reading" label="Leitura (minutos)">
              <Input id="article-reading" type="number" min={1} max={120} value={form.reading_minutes} onChange={(event) => update("reading_minutes", Number(event.target.value))} />
            </Field>
            <div className="flex items-end gap-3 pb-2">
              <Switch id="article-published" checked={form.published} onCheckedChange={(value) => update("published", value)} />
              <Label htmlFor="article-published">Publicado</Label>
            </div>
          </div>
          <Field id="article-image" label="URL da imagem de capa (opcional)">
            <Input id="article-image" type="url" maxLength={2000} value={form.image_url} onChange={(event) => update("image_url", event.target.value)} placeholder="https://" />
          </Field>
          <div className="grid gap-5 border-t border-border pt-5 sm:grid-cols-2">
            <Field id="article-seo-title" label="Título para buscadores">
              <Input id="article-seo-title" maxLength={200} value={form.seo_title} onChange={(event) => update("seo_title", event.target.value)} />
            </Field>
            <Field id="article-seo-description" label="Descrição para buscadores">
              <Textarea id="article-seo-description" rows={3} maxLength={500} value={form.seo_description} onChange={(event) => update("seo_description", event.target.value)} />
            </Field>
          </div>
          {error ? <p role="alert" className="border border-destructive/30 p-3 text-sm text-destructive">{error}</p> : null}
          <div className="flex justify-end gap-3 border-t border-border pt-5">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={busy}>{busy ? "Salvando..." : "Salvar artigo"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function CategoryEditor({ category, open, onOpenChange, onSave }: { category: Category | null; open: boolean; onOpenChange: (open: boolean) => void; onSave: SaveInput }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) { setName(category?.name ?? ""); setError(null); }
  }, [open, category]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const value = category ? { id: category.id, name } : { name };
    const parsed = adminSaveSchema.safeParse({ table: "categories", value });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Informe a categoria."); return; }
    setBusy(true);
    try {
      await onSave(parsed.data);
      onOpenChange(false);
    } catch (cause) {
      setError(parseError(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-xl">
        <DialogHeader><DialogTitle className="font-display text-3xl font-normal">{category ? "Editar categoria" : "Nova categoria"}</DialogTitle><DialogDescription>As categorias ajudam a organizar e filtrar os artigos.</DialogDescription></DialogHeader>
        <form onSubmit={submit} className="grid gap-5">
          <Field id="category-name" label="Nome da categoria"><Input id="category-name" required minLength={2} maxLength={100} value={name} onChange={(event) => setName(event.target.value)} /></Field>
          {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
          <div className="flex justify-end gap-3"><Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button><Button type="submit" disabled={busy}>{busy ? "Salvando..." : "Salvar categoria"}</Button></div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function SettingsEditor({ settings, onSave }: { settings: Settings; onSave: SaveInput }) {
  const [form, setForm] = useState<SettingsValue>({ ...settings, id: 1 });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => setForm({ ...settings, id: 1 }), [settings]);

  function update(key: keyof Omit<SettingsValue, "id">, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = adminSaveSchema.safeParse({ table: "site_settings", value: form });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Revise os campos informados."); return; }
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      await onSave(parsed.data);
      setSaved(true);
    } catch (cause) {
      setError(parseError(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-8">
      <section className="rounded-xl border border-border bg-card p-6 sm:p-8">
        <h2 className="font-display text-3xl">Identidade e apresentação</h2>
        <p className="mt-2 text-sm text-muted-foreground">Informações principais usadas em todo o site.</p>
        <div className="mt-7 grid gap-5">
          <Field id="settings-name" label="Nome da empresa"><Input id="settings-name" required maxLength={150} value={form.name} onChange={(event) => update("name", event.target.value)} /></Field>
          <Field id="settings-description" label="Descrição"><Textarea id="settings-description" rows={3} maxLength={2000} value={form.description} onChange={(event) => update("description", event.target.value)} /></Field>
          <Field id="settings-logo" label="URL do logotipo" hint="Deixe em branco para manter o arquivo de logo original nas páginas públicas."><Input id="settings-logo" maxLength={2000} value={form.logo_url} onChange={(event) => update("logo_url", event.target.value)} /></Field>
          <Field id="settings-footer" label="Texto do rodapé"><Textarea id="settings-footer" rows={3} maxLength={1000} value={form.footer} onChange={(event) => update("footer", event.target.value)} /></Field>
        </div>
      </section>
      <section className="rounded-xl border border-border bg-card p-6 sm:p-8">
        <h2 className="font-display text-3xl">Contato e atendimento</h2>
        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          <Field id="settings-email" label="E-mail"><Input id="settings-email" type="email" maxLength={254} value={form.email} onChange={(event) => update("email", event.target.value)} /></Field>
          <Field id="settings-phone" label="Telefone"><Input id="settings-phone" maxLength={30} value={form.phone} onChange={(event) => update("phone", event.target.value)} /></Field>
          <Field id="settings-whatsapp" label="WhatsApp" hint="Inclua o código do país e da cidade."><Input id="settings-whatsapp" maxLength={30} value={form.whatsapp} onChange={(event) => update("whatsapp", event.target.value)} /></Field>
          <Field id="settings-instagram" label="Instagram"><Input id="settings-instagram" maxLength={100} value={form.instagram} onChange={(event) => update("instagram", event.target.value)} /></Field>
          <div className="sm:col-span-2"><Field id="settings-address" label="Endereço"><Textarea id="settings-address" rows={2} maxLength={500} value={form.address} onChange={(event) => update("address", event.target.value)} /></Field></div>
          <div className="sm:col-span-2"><Field id="settings-hours" label="Horário de atendimento"><Textarea id="settings-hours" rows={2} maxLength={500} value={form.hours} onChange={(event) => update("hours", event.target.value)} /></Field></div>
        </div>
      </section>
      <section className="rounded-xl border border-border bg-card p-6 sm:p-8">
        <h2 className="font-display text-3xl">Sobre a empresa</h2>
        <div className="mt-7 grid gap-5">
          <Field id="settings-history" label="História"><Textarea id="settings-history" rows={6} maxLength={15000} value={form.history} onChange={(event) => update("history", event.target.value)} /></Field>
          <div className="grid gap-5 md:grid-cols-3">
            <Field id="settings-mission" label="Missão"><Textarea id="settings-mission" rows={5} maxLength={5000} value={form.mission} onChange={(event) => update("mission", event.target.value)} /></Field>
            <Field id="settings-vision" label="Visão"><Textarea id="settings-vision" rows={5} maxLength={5000} value={form.vision} onChange={(event) => update("vision", event.target.value)} /></Field>
            <Field id="settings-values" label="Valores"><Textarea id="settings-values" rows={5} maxLength={5000} value={form.values_text} onChange={(event) => update("values_text", event.target.value)} /></Field>
          </div>
        </div>
      </section>
      {error ? <p role="alert" className="border border-destructive/30 p-4 text-sm text-destructive">{error}</p> : null}
      {saved ? <p role="status" className="rounded-xl border border-border bg-card p-4 text-sm">Configurações salvas e páginas públicas atualizadas.</p> : null}
      <div className="sticky bottom-4 z-10 flex justify-end rounded-xl border border-border bg-background/95 p-4 backdrop-blur-md">
        <Button type="submit" disabled={busy} className="min-w-44">{busy ? "Salvando..." : "Salvar configurações"}</Button>
      </div>
    </form>
  );
}

export function DeleteConfirmation({ title, description, onDelete, busy }: { title: string; description: string; onDelete: () => Promise<unknown>; busy: boolean }) {
  const [error, setError] = useState<string | null>(null);
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild><Button type="button" variant="ghost" size="sm" className="text-destructive hover:text-destructive">Excluir</Button></AlertDialogTrigger>
      <AlertDialogContent className="rounded-xl">
        <AlertDialogHeader><AlertDialogTitle>{title}</AlertDialogTitle><AlertDialogDescription>{description} Esta ação não pode ser desfeita.</AlertDialogDescription></AlertDialogHeader>
        {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" disabled={busy} onClick={(event) => {
            event.preventDefault();
            setError(null);
            void onDelete().catch((cause) => setError(parseError(cause)));
          }}>{busy ? "Excluindo..." : "Confirmar exclusão"}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

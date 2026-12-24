import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  FileText,
  FolderTree,
  Inbox,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Mail,
  Pencil,
  Phone,
  Plus,
  Settings2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ThemeToggle } from "@/components/theme-provider";
import { BrandLogo } from "@/components/brand-logo";
import { ArticleEditor, CategoryEditor, DeleteConfirmation, SettingsEditor, type AdminSaveInput } from "@/components/admin-forms";
import { ServiceEditor } from "@/components/service-editor";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatDate, type Article, type Category, type ContactRequest, type Service } from "@/lib/content";
import { deleteAdmin, getAdmin, saveAdmin, updateContact } from "@/lib/site.functions";

const tabs = [
  { id: "visao-geral", label: "Visão geral", icon: LayoutDashboard },
  { id: "servicos", label: "Serviços", icon: BriefcaseBusiness },
  { id: "artigos", label: "Artigos", icon: FileText },
  { id: "categorias", label: "Categorias", icon: FolderTree },
  { id: "solicitacoes", label: "Solicitações", icon: Inbox },
  { id: "configuracoes", label: "Configurações", icon: Settings2 },
] as const;
type AdminTab = (typeof tabs)[number]["id"];
type DeleteTable = "services" | "articles" | "categories" | "contact_requests";
type ContactStatus = "novo" | "em atendimento" | "atendido";
const contactStatuses: readonly ContactStatus[] = ["novo", "em atendimento", "atendido"];
function toContactStatus(value: string): ContactStatus {
  return contactStatuses.find((status) => status === value) ?? "novo";
}

const headings: Record<AdminTab, { title: string; description: string }> = {
  "visao-geral": { title: "Visão geral", description: "Acompanhe o conteúdo publicado e as solicitações recebidas." },
  servicos: { title: "Serviços", description: "Gerencie a apresentação e a ordem das soluções da CSR." },
  artigos: { title: "Artigos", description: "Crie, revise e publique os conteúdos do site." },
  categorias: { title: "Categorias", description: "Organize os assuntos usados nos artigos e filtros públicos." },
  solicitacoes: { title: "Solicitações", description: "Leia as mensagens e atualize o andamento de cada atendimento." },
  configuracoes: { title: "Configurações da empresa", description: "Atualize as informações institucionais exibidas nas páginas públicas." },
};

export function AdminDashboard({ email, onSignOut }: { email: string; onSignOut: () => Promise<void> }) {
  const search = useSearch({ from: "/admin/" });
  const navigate = useNavigate({ from: "/admin/" });
  const queryClient = useQueryClient();
  const tab: AdminTab = tabs.find((item) => item.id === search.tab)?.id ?? "visao-geral";
  const page = Math.max(1, Math.floor(search.page));
  const heading = headings[tab];

  const adminQuery = useQuery({
    queryKey: ["admin", page],
    queryFn: () => getAdmin({ data: { page } }),
    retry: false,
    staleTime: 15_000,
  });

  const saveFn = useServerFn(saveAdmin);
  const deleteFn = useServerFn(deleteAdmin);
  const contactFn = useServerFn(updateContact);

  const saveMutation = useMutation({
    mutationFn: saveFn,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin"] }),
        queryClient.invalidateQueries({ queryKey: ["site"] }),
        queryClient.invalidateQueries({ queryKey: ["articles"] }),
        queryClient.invalidateQueries({ queryKey: ["service"] }),
        queryClient.invalidateQueries({ queryKey: ["article"] }),
      ]);
      toast.success("Alterações salvas com sucesso.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteFn,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin"] }),
        queryClient.invalidateQueries({ queryKey: ["site"] }),
        queryClient.invalidateQueries({ queryKey: ["articles"] }),
      ]);
      toast.success("Registro excluído.");
    },
  });

  const contactMutation = useMutation({
    mutationFn: contactFn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
      toast.success("Atendimento atualizado.");
    },
    onError: () => toast.error("Não foi possível atualizar o atendimento."),
  });

  function changeTab(next: AdminTab) {
    void navigate({ to: ".", search: { tab: next, page: 1 } });
  }

  async function save(input: AdminSaveInput) {
    await saveMutation.mutateAsync({ data: input });
  }

  async function remove(table: DeleteTable, id: string) {
    await deleteMutation.mutateAsync({ data: { table, id } });
  }

  async function signOut() {
    await onSignOut();
    await navigate({ to: "/admin/login" });
  }

  return (
    <div className="admin-premium min-h-screen bg-background lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="hidden bg-graphite text-primary-foreground lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="border-b border-white/10 px-7 py-8">
          <Link to="/" aria-label="Abrir o site da CSR Contabilidade" className="inline-flex rounded-xl"><BrandLogo onDark className="h-16" /></Link>
          <p className="mt-4 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-primary-foreground/35">Painel de gestão</p>
        </div>
        <AdminNavigation tab={tab} onChange={changeTab} />
        <div className="mt-auto border-t border-white/10 p-6">
          <p className="truncate text-xs text-primary-foreground/45" title={email}>{email}</p>
          <button type="button" onClick={() => void signOut()} className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-primary-foreground/70 hover:text-primary-foreground"><LogOut className="size-4" /> Sair do painel</button>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-md">
          <div className="flex items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-10">
            <div className="lg:hidden"><BrandLogo className="h-11" /></div>
            <div className="hidden lg:block"><p className="text-xs text-muted-foreground">CSR Contabilidade / {heading.title}</p></div>
            <div className="flex items-center gap-2"><ThemeToggle />
              <Link to="/" className="inline-flex h-10 items-center gap-2 border border-border px-3 text-xs font-bold hover:bg-paper"><span className="hidden sm:inline">Ver site</span><ArrowUpRight className="size-4" /></Link>
              <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => void signOut()} aria-label="Sair do painel"><LogOut className="size-4" /></Button>
            </div>
          </div>
          <div className="overflow-x-auto border-t border-border px-3 py-2 lg:hidden"><AdminNavigation tab={tab} onChange={changeTab} mobile /></div>
        </header>

        <main className="px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          <div className="mx-auto max-w-[90rem]">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div><p className="eyebrow text-muted-foreground">Administração</p><h1 className="display-title mt-5 text-4xl sm:text-5xl">{heading.title}</h1><p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground">{heading.description}</p></div>
              {tab === "solicitacoes" && adminQuery.data ? <span className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">{adminQuery.data.contactCount} registros</span> : null}
            </div>

            <div className="mt-9">
              {adminQuery.isPending ? (
                <div className="flex min-h-72 items-center justify-center" role="status"><LoaderCircle className="size-6 animate-spin text-muted-foreground" /><span className="ml-3 text-sm text-muted-foreground">Carregando dados...</span></div>
              ) : adminQuery.isError ? (
                <div className="border border-destructive/30 bg-card p-8 text-center" role="alert"><h2 className="font-display text-3xl">Não foi possível carregar o painel.</h2><p className="mt-3 text-sm text-muted-foreground">Verifique sua conexão e tente novamente. Seu acesso será validado novamente.</p><Button className="mt-6" onClick={() => void adminQuery.refetch()}>Tentar novamente</Button></div>
              ) : (
                <>
                  {tab === "visao-geral" ? <Overview data={adminQuery.data} onOpenContacts={() => changeTab("solicitacoes")} onOpenArticles={() => changeTab("artigos")} /> : null}
                  {tab === "servicos" ? <ServicesManager services={adminQuery.data.services} onSave={save} onDelete={remove} saving={saveMutation.isPending} deleting={deleteMutation.isPending} /> : null}
                  {tab === "artigos" ? <ArticlesManager data={adminQuery.data} page={page} onPage={(next) => void navigate({ to: ".", search: { tab, page: next } })} onSave={save} onDelete={remove} saving={saveMutation.isPending} deleting={deleteMutation.isPending} /> : null}
                  {tab === "categorias" ? <CategoriesManager categories={adminQuery.data.categories} onSave={save} onDelete={remove} saving={saveMutation.isPending} deleting={deleteMutation.isPending} /> : null}
                  {tab === "solicitacoes" ? <ContactsManager contacts={adminQuery.data.contacts} count={adminQuery.data.contactCount} page={page} onPage={(next) => void navigate({ to: ".", search: { tab, page: next } })} onStatus={(id, status) => contactMutation.mutateAsync({ data: { id, status } }).then(() => undefined)} onDelete={remove} deleting={deleteMutation.isPending} /> : null}
                  {tab === "configuracoes" ? <SettingsEditor settings={adminQuery.data.settings} onSave={save} /> : null}
                </>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function AdminNavigation({ tab, onChange, mobile = false }: { tab: AdminTab; onChange: (tab: AdminTab) => void; mobile?: boolean }) {
  return (
    <nav aria-label="Seções do painel" className={mobile ? "flex min-w-max gap-1" : "grid gap-1 p-4"}>
      {tabs.map(({ id, label, icon: Icon }) => (
        <button key={id} type="button" onClick={() => onChange(id)} aria-current={tab === id ? "page" : undefined} className={mobile ? `inline-flex items-center gap-2 px-3 py-2 text-xs font-bold ${tab === id ? "bg-primary text-primary-foreground" : "text-muted-foreground"}` : `flex items-center gap-3 px-4 py-3 text-left text-xs font-bold transition-colors ${tab === id ? "bg-primary text-primary-foreground" : "text-primary-foreground/70 hover:bg-primary-foreground/5 hover:text-primary-foreground"}`}>
          <Icon className="size-4 shrink-0" />{label}
        </button>
      ))}
    </nav>
  );
}

type AdminData = Awaited<ReturnType<typeof getAdmin>>;

function Overview({ data, onOpenContacts, onOpenArticles }: { data: AdminData; onOpenContacts: () => void; onOpenArticles: () => void }) {
  const cards = [
    { label: "Solicitações", value: data.stats.contacts, detail: "mensagens recebidas", icon: Inbox },
    { label: "Artigos publicados", value: data.stats.published, detail: "conteúdos no site", icon: FileText },
    { label: "Rascunhos", value: data.stats.drafts, detail: "aguardando revisão", icon: Pencil },
    { label: "Serviços ativos", value: data.services.filter((service) => service.published).length, detail: `${data.services.length} cadastrados`, icon: BriefcaseBusiness },
  ];
  return (
    <div className="grid gap-8">
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, detail, icon: Icon }) => <article key={label} className="rounded-2xl border border-border bg-card p-6 shadow-sm"><div className="flex items-start justify-between"><p className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">{label}</p><Icon className="size-5 text-muted-foreground" strokeWidth={1.5} /></div><p className="display-title mt-6 text-5xl">{String(value).padStart(2, "0")}</p><p className="mt-2 text-xs text-muted-foreground">{detail}</p></article>)}
      </div>
      <div className="grid gap-8 xl:grid-cols-[1.35fr_0.65fr]">
        <section className="border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border p-6"><div><h2 className="font-display text-3xl">Solicitações recentes</h2><p className="mt-1 text-xs text-muted-foreground">As mensagens mais novas aparecem primeiro.</p></div><Button variant="ghost" size="sm" onClick={onOpenContacts}>Ver todas <ArrowRight className="size-4" /></Button></div>
          {data.contacts.length ? <div>{data.contacts.slice(0, 5).map((contact) => <div key={contact.id} className="grid gap-2 border-b border-border p-5 last:border-0 sm:grid-cols-[minmax(0,1fr)_auto]"><div className="min-w-0"><p className="truncate text-sm font-bold">{contact.name}</p><p className="mt-1 truncate text-xs text-muted-foreground">{contact.subject}</p></div><div className="text-left sm:text-right"><StatusBadge status={contact.status} /><p className="mt-2 text-[0.7rem] text-muted-foreground">{formatDate(contact.created_at)}</p></div></div>)}</div> : <p className="p-8 text-sm text-muted-foreground">Nenhuma solicitação recebida até agora.</p>}
        </section>
        <section className="rounded-2xl bg-graphite p-7 text-primary-foreground">
          <p className="eyebrow text-primary-foreground/40">Atalhos</p><h2 className="display-title mt-6 text-4xl">Mantenha o site atualizado.</h2><p className="mt-4 text-sm leading-6 text-primary-foreground/50">Revise os rascunhos e acompanhe os novos pedidos de contato.</p>
          <div className="mt-8 grid gap-3"><Button variant="secondary" className="justify-between rounded-xl" onClick={onOpenArticles}>Revisar artigos <ArrowUpRight className="size-4" /></Button><Button variant="secondary" className="justify-between rounded-xl" onClick={onOpenContacts}>Abrir solicitações <ArrowUpRight className="size-4" /></Button></div>
        </section>
      </div>
    </div>
  );
}

function SectionAction({ label, onClick }: { label: string; onClick: () => void }) {
  return <div className="mb-6 flex justify-end"><Button onClick={onClick}><Plus className="size-4" />{label}</Button></div>;
}

function ServicesManager({ services, onSave, onDelete, saving, deleting }: { services: Service[]; onSave: (input: AdminSaveInput) => Promise<void>; onDelete: (table: DeleteTable, id: string) => Promise<void>; saving: boolean; deleting: boolean }) {
  const [editor, setEditor] = useState<{ open: boolean; service: Service | null }>({ open: false, service: null });
  return (
    <><SectionAction label="Novo serviço" onClick={() => setEditor({ open: true, service: null })} />
      <div className="border border-border bg-card">
        {services.map((service) => <article key={service.id} className="grid gap-4 border-b border-border p-5 last:border-0 md:grid-cols-[3rem_minmax(0,1fr)_auto_auto] md:items-center"><span className="font-display text-xl text-muted-foreground">{String(service.position).padStart(2, "0")}</span><div className="min-w-0"><h2 className="truncate text-sm font-bold">{service.name}</h2><p className="mt-1 line-clamp-1 text-xs text-muted-foreground">/{service.slug}</p></div><StatusBadge published={service.published} /><div className="flex items-center gap-1"><Button variant="ghost" size="sm" onClick={() => setEditor({ open: true, service })}><Pencil className="size-4" />Editar</Button><DeleteConfirmation title={`Excluir ${service.name}?`} description="O serviço deixará de aparecer no site." busy={deleting} onDelete={() => onDelete("services", service.id)} /></div></article>)}
        {!services.length ? <EmptyState text="Nenhum serviço cadastrado." /> : null}
      </div>
      <ServiceEditor pageContentAvailable={services.every((item) => "page_content" in item)} service={editor.service} open={editor.open} onOpenChange={(open) => setEditor((current) => ({ ...current, open }))} onSave={onSave} />
      {saving ? <span className="sr-only">Salvando serviço</span> : null}
    </>
  );
}

function ArticlesManager({ data, page, onPage, onSave, onDelete, deleting }: { data: AdminData; page: number; onPage: (page: number) => void; onSave: (input: AdminSaveInput) => Promise<void>; onDelete: (table: DeleteTable, id: string) => Promise<void>; saving: boolean; deleting: boolean }) {
  const [editor, setEditor] = useState<{ open: boolean; article: Article | null }>({ open: false, article: null });
  return (
    <><SectionAction label="Novo artigo" onClick={() => setEditor({ open: true, article: null })} />
      <div className="border border-border bg-card">
        {data.articles.map((article) => { const category = data.categories.find((item) => item.id === article.category_id); return <article key={article.id} className="grid gap-4 border-b border-border p-5 last:border-0 lg:grid-cols-[minmax(0,1fr)_10rem_7rem_auto] lg:items-center"><div className="min-w-0"><h2 className="truncate text-sm font-bold">{article.title}</h2><p className="mt-1 truncate text-xs text-muted-foreground">{category?.name ?? "Sem categoria"} · /{article.slug}</p></div><p className="text-xs text-muted-foreground">{article.published_at ? formatDate(article.published_at) : "Ainda não publicado"}</p><StatusBadge published={article.published} /><div className="flex items-center gap-1"><Button variant="ghost" size="sm" onClick={() => setEditor({ open: true, article })}><Pencil className="size-4" />Editar</Button><DeleteConfirmation title={`Excluir ${article.title}?`} description="O artigo será removido do painel e do site." busy={deleting} onDelete={() => onDelete("articles", article.id)} /></div></article>; })}
        {!data.articles.length ? <EmptyState text="Nenhum artigo nesta página." /> : null}
      </div>
      <Pagination page={page} count={data.articleCount} onPage={onPage} />
      <ArticleEditor article={editor.article} categories={data.categories} open={editor.open} onOpenChange={(open) => setEditor((current) => ({ ...current, open }))} onSave={onSave} />
    </>
  );
}

function CategoriesManager({ categories, onSave, onDelete, deleting }: { categories: Category[]; onSave: (input: AdminSaveInput) => Promise<void>; onDelete: (table: DeleteTable, id: string) => Promise<void>; saving: boolean; deleting: boolean }) {
  const [editor, setEditor] = useState<{ open: boolean; category: Category | null }>({ open: false, category: null });
  return (
    <><SectionAction label="Nova categoria" onClick={() => setEditor({ open: true, category: null })} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{categories.map((category) => <article key={category.id} className="border border-border bg-card p-5"><FolderTree className="size-5 text-muted-foreground" strokeWidth={1.5} /><h2 className="mt-5 font-display text-2xl">{category.name}</h2><div className="mt-5 flex gap-1 border-t border-border pt-3"><Button variant="ghost" size="sm" onClick={() => setEditor({ open: true, category })}><Pencil className="size-4" />Editar</Button><DeleteConfirmation title={`Excluir ${category.name}?`} description="Os artigos desta categoria serão mantidos, mas ficarão sem categoria." busy={deleting} onDelete={() => onDelete("categories", category.id)} /></div></article>)}</div>
      {!categories.length ? <EmptyState text="Nenhuma categoria cadastrada." /> : null}
      <CategoryEditor category={editor.category} open={editor.open} onOpenChange={(open) => setEditor((current) => ({ ...current, open }))} onSave={onSave} />
    </>
  );
}

function ContactsManager({ contacts, count, page, onPage, onStatus, onDelete, deleting }: { contacts: ContactRequest[]; count: number; page: number; onPage: (page: number) => void; onStatus: (id: string, status: ContactStatus) => Promise<void>; onDelete: (table: DeleteTable, id: string) => Promise<void>; deleting: boolean }) {
  const [selected, setSelected] = useState<ContactRequest | null>(null);
  return (
    <><div className="border border-border bg-card">
      {contacts.map((contact) => <article key={contact.id} className="grid gap-4 border-b border-border p-5 last:border-0 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_11rem_auto] xl:items-center"><div className="min-w-0"><div className="flex flex-wrap items-center gap-3"><h2 className="truncate text-sm font-bold">{contact.name}</h2><StatusBadge status={contact.status} /></div><p className="mt-2 truncate text-xs text-muted-foreground">{contact.subject} · {formatDate(contact.created_at)}</p></div><div className="min-w-0 text-xs text-muted-foreground"><p className="flex items-center gap-2 truncate"><Mail className="size-3.5 shrink-0" />{contact.email}</p><p className="mt-2 flex items-center gap-2"><Phone className="size-3.5 shrink-0" />{contact.phone}</p></div><Select value={contact.status} onValueChange={(value) => void onStatus(contact.id, toContactStatus(value))}><SelectTrigger aria-label={`Status de ${contact.name}`} className="rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="novo">Novo</SelectItem><SelectItem value="em atendimento">Em atendimento</SelectItem><SelectItem value="atendido">Atendido</SelectItem></SelectContent></Select><div className="flex items-center gap-1"><Button variant="ghost" size="sm" onClick={() => setSelected(contact)}>Abrir</Button><DeleteConfirmation title={`Excluir solicitação de ${contact.name}?`} description="A mensagem e seu histórico de atendimento serão removidos." busy={deleting} onDelete={() => onDelete("contact_requests", contact.id)} /></div></article>)}
      {!contacts.length ? <EmptyState text="Nenhuma solicitação nesta página." /> : null}
    </div><Pagination page={page} count={count} onPage={onPage} />
    <Dialog open={Boolean(selected)} onOpenChange={(open) => { if (!open) setSelected(null); }}><DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto rounded-xl">{selected ? <><DialogHeader><DialogTitle className="font-display text-3xl font-normal">{selected.subject}</DialogTitle><DialogDescription>Recebida em {formatDate(selected.created_at)}</DialogDescription></DialogHeader><div className="grid gap-3 border-y border-border py-5 text-sm sm:grid-cols-2"><p><strong>Nome:</strong><br />{selected.name}</p><p><strong>Telefone:</strong><br />{selected.phone}</p><p className="sm:col-span-2"><strong>E-mail:</strong><br /><a className="underline underline-offset-4" href={`mailto:${selected.email}`}>{selected.email}</a></p></div><div><p className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">Mensagem</p><p className="mt-4 whitespace-pre-line text-sm leading-7">{selected.message}</p></div><div className="flex justify-end"><a href={`mailto:${selected.email}?subject=${encodeURIComponent(`Resposta: ${selected.subject}`)}`} className="inline-flex items-center gap-2 bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">Responder por e-mail <ArrowUpRight className="size-4" /></a></div></> : null}</DialogContent></Dialog>
    </>
  );
}

function StatusBadge({ published, status }: { published?: boolean; status?: string }) {
  const label = status ?? (published ? "Publicado" : "Rascunho");
  return <span className={`inline-flex w-fit items-center gap-2 border px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.08em] ${status === "atendido" || published ? "border-foreground/20 bg-paper" : "border-border text-muted-foreground"}`}><span className="size-1.5 rounded-full bg-current" />{label}</span>;
}

function Pagination({ page, count, onPage }: { page: number; count: number; onPage: (page: number) => void }) {
  const pages = Math.max(1, Math.ceil(count / 20));
  if (pages <= 1) return null;
  return <nav aria-label="Paginação do painel" className="mt-6 flex items-center justify-between"><Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}><ArrowLeft className="size-4" />Anterior</Button><span className="text-xs text-muted-foreground">Página {page} de {pages}</span><Button variant="outline" size="sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>Próxima<ArrowRight className="size-4" /></Button></nav>;
}

function EmptyState({ text }: { text: string }) {
  return <p className="p-10 text-center text-sm text-muted-foreground">{text}</p>;
}

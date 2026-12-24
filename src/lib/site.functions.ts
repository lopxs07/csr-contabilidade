import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { ArticleWithCategory, Category, ContactRequest, Service, Settings } from "./content";
import { adminSaveSchema, contactSchema, isHumanContact } from "./validation";

export const getConnectionStatus = createServerFn({ method: "GET" }).handler(() => ({ configured: Boolean(process.env["SUPABASE_URL"] && process.env["SUPABASE_PUBLISHABLE_KEY"]), url: process.env["SUPABASE_URL"] ?? "", publishableKey: process.env["SUPABASE_PUBLISHABLE_KEY"] ?? "" }));

export const getSite = createServerFn({ method: "GET" }).handler(async () => {
  if (!process.env["SUPABASE_URL"] || !process.env["SUPABASE_PUBLISHABLE_KEY"]) {
    const { sourceSettings, sourceServices } = await import("./source-content");
    return { settings: sourceSettings, services: sourceServices, articles: [], categories: [], connectionPending: true };
  }
  const { publicClient } = await import("./data.server");
  const db = publicClient();
  const [settings, services, articles, categories] = await Promise.all([
    db.from("site_settings").select("*").eq("id", 1).single(),
    db.from("services").select("*").eq("published", true).order("position").order("id"),
    db
      .from("articles")
      .select("*,categories(name)")
      .eq("published", true)
      .order("published_at", { ascending: false })
      .order("id")
      .limit(6),
    db.from("categories").select("*").order("name"),
  ]);

  for (const response of [settings, services, articles, categories]) {
    if (response.error) throw new Error("Não foi possível carregar as informações.");
  }
  if (!settings.data) throw new Error("Não foi possível carregar as informações.");

  return {
    connectionPending: false,
    settings: settings.data as Settings,
    services: (services.data ?? []) as Service[],
    articles: (articles.data ?? []) as ArticleWithCategory[],
    categories: (categories.data ?? []) as Category[],
  };
});

export const siteQuery = queryOptions({
  queryKey: ["site"],
  queryFn: () => getSite(),
  staleTime: 60_000,
});

export const getService = createServerFn({ method: "GET" })
  .inputValidator((value) => z.object({ slug: z.string().max(160) }).parse(value))
  .handler(async ({ data }) => {
    if (!process.env["SUPABASE_URL"] || !process.env["SUPABASE_PUBLISHABLE_KEY"]) {
      const { sourceServices } = await import("./source-content");
      return sourceServices.find(service => service.slug === data.slug) ?? null;
    }
    const { publicClient } = await import("./data.server");
    const result = await publicClient()
      .from("services")
      .select("*")
      .eq("slug", data.slug)
      .eq("published", true)
      .maybeSingle();
    if (result.error) throw new Error("Não foi possível carregar o serviço.");
    return result.data as Service | null;
  });

export const serviceQuery = (slug: string) =>
  queryOptions({
    queryKey: ["service", slug],
    queryFn: () => getService({ data: { slug } }),
  });

export const getArticle = createServerFn({ method: "GET" })
  .inputValidator((value) => z.object({ slug: z.string().max(160) }).parse(value))
  .handler(async ({ data }) => {
    if (!process.env["SUPABASE_URL"] || !process.env["SUPABASE_PUBLISHABLE_KEY"]) return null;
    const { publicClient } = await import("./data.server");
    const result = await publicClient()
      .from("articles")
      .select("*,categories(name)")
      .eq("slug", data.slug)
      .eq("published", true)
      .maybeSingle();
    if (result.error) throw new Error("Não foi possível carregar o artigo.");
    return result.data as ArticleWithCategory | null;
  });

export const articleQuery = (slug: string) =>
  queryOptions({
    queryKey: ["article", slug],
    queryFn: () => getArticle({ data: { slug } }),
  });

export const findArticles = createServerFn({ method: "GET" })
  .inputValidator((value) =>
    z
      .object({
        q: z.string().max(100).default(""),
        category: z.string().max(100).default(""),
        page: z.number().default(1),
      })
      .parse(value),
  )
  .handler(async ({ data }) => {
    if (!process.env["SUPABASE_URL"] || !process.env["SUPABASE_PUBLISHABLE_KEY"]) return { articles: [], count: 0 };
    const { publicClient } = await import("./data.server");
    let query = publicClient()
      .from("articles")
      .select("*,categories(name)", { count: "exact" })
      .eq("published", true)
      .order("published_at", { ascending: false })
      .order("id");

    if (data.q) query = query.ilike("title", `%${data.q.replace(/[%_,]/g, "")}%`);
    if (z.uuid().safeParse(data.category).success) query = query.eq("category_id", data.category);

    const page = Math.min(10000, Math.max(1, Math.floor(data.page)));
    const result = await query.range((page - 1) * 9, page * 9 - 1);
    if (result.error) throw new Error("Não foi possível buscar os artigos.");
    return { articles: (result.data ?? []) as ArticleWithCategory[], count: result.count ?? 0 };
  });

export const articlesQuery = (q = "", category = "", page = 1) =>
  queryOptions({
    queryKey: ["articles", q, category, page],
    queryFn: () => findArticles({ data: { q, category, page } }),
  });

export const sendContact = createServerFn({ method: "POST" })
  .inputValidator((value) => contactSchema.parse(value))
  .handler(async ({ data }) => {
    if (!isHumanContact(data, Date.now())) {
      return { ok: false, message: "Não foi possível validar o envio. Aguarde alguns segundos e tente novamente." };
    }

    if (!process.env["SUPABASE_URL"] || !process.env["SUPABASE_SERVICE_ROLE_KEY"]) return { ok: false, message: "O envio aguarda a configuração da conexão da CSR. Sua mensagem ainda não foi enviada." };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const id = crypto.randomUUID();
    const { error } = await supabaseAdmin.from("contact_requests").insert({
      id,
      name: data.name,
      email: data.email,
      phone: data.phone,
      subject: data.subject,
      message: data.message,
    });

    if (error) {
      console.error("Contact insert failed", error.code);
      return { ok: false, message: "Não foi possível enviar. Tente novamente." };
    }

    return { ok: true, message: "Mensagem recebida! Obrigado por entrar em contato com a CSR.", id };
  });

export const getAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value) => z.object({ page: z.number().default(1) }).parse(value))
  .handler(async ({ context, data }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Acesso restrito aos administradores autorizados.");

    const db = context.supabase;
    const page = Math.min(10000, Math.max(1, Math.floor(data.page)));
    const [services, articles, contacts, settings, categories, totalContacts, totalPublished, totalDrafts] =
      await Promise.all([
        db.from("services").select("*").order("position").order("id").limit(100),
        db
          .from("articles")
          .select("*", { count: "exact" })
          .order("created_at", { ascending: false })
          .order("id")
          .range((page - 1) * 20, page * 20 - 1),
        db
          .from("contact_requests")
          .select("*", { count: "exact" })
          .order("created_at", { ascending: false })
          .order("id")
          .range((page - 1) * 20, page * 20 - 1),
        db.from("site_settings").select("*").eq("id", 1).single(),
        db.from("categories").select("*").order("name"),
        db.from("contact_requests").select("id", { count: "exact", head: true }),
        db.from("articles").select("id", { count: "exact", head: true }).eq("published", true),
        db.from("articles").select("id", { count: "exact", head: true }).eq("published", false),
      ]);

    for (const response of [services, articles, contacts, settings, categories, totalContacts, totalPublished, totalDrafts]) {
      if (response.error) throw new Error("Não foi possível carregar o painel.");
    }
    if (!settings.data) throw new Error("Não foi possível carregar o painel.");

    return {
      services: (services.data ?? []) as Service[],
      articles: (articles.data ?? []) as ArticleWithCategory[],
      contacts: (contacts.data ?? []) as ContactRequest[],
      settings: settings.data as Settings,
      categories: (categories.data ?? []) as Category[],
      articleCount: articles.count ?? 0,
      contactCount: contacts.count ?? 0,
      stats: {
        contacts: totalContacts.count ?? 0,
        published: totalPublished.count ?? 0,
        drafts: totalDrafts.count ?? 0,
      },
    };
  });

export const saveAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value) => adminSaveSchema.parse(value))
  .handler(async ({ context, data }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Acesso não autorizado.");
    const db = context.supabase;
    let error: { code?: string; message?: string } | null = null;

    if (data.table === "site_settings") {
      const result = await db.from("site_settings").update(data.value).eq("id", 1);
      error = result.error;
    } else if (data.table === "services") {
      const { id, page_content, included, ...rest } = data.value;
      // Sem a chave quando a coluna não deve ser alterada.
      const values = {
        ...rest,
        ...(page_content === undefined ? {} : { page_content }),
        // Em serviço novo, o banco já usa texto vazio como padrão.
        ...(included === undefined || (!id && !included) ? {} : { included }),
      };
      const result = id
        ? await db.from("services").update(values).eq("id", id)
        : await db.from("services").insert(values);
      error = result.error;
    } else if (data.table === "categories") {
      const { id, ...values } = data.value;
      const result = id
        ? await db.from("categories").update(values).eq("id", id)
        : await db.from("categories").insert(values);
      error = result.error;
    } else {
      const { id, ...values } = data.value;
      let publishedAt: string | null = null;
      if (values.published) {
        let previous: string | null = null;
        if (id) {
          const existing = await db.from("articles").select("published_at").eq("id", id).single();
          if (existing.error) throw new Error("Não foi possível verificar a publicação.");
          previous = existing.data.published_at;
        }
        publishedAt = previous ?? new Date().toISOString();
      }
      const payload = { ...values, published_at: publishedAt };
      const result = id
        ? await db.from("articles").update(payload).eq("id", id)
        : await db.from("articles").insert(payload);
      error = result.error;
    }

    if (error) {
      if (error.code === "PGRST204" || error.code === "42703") {
        throw new Error("O banco de dados está desatualizado. Execute a migração 0001_service_page_content.sql no Supabase e tente novamente.");
      }
      throw new Error(error.code === "23505" ? "Este nome ou endereço já está em uso." : "Não foi possível salvar.");
    }
    return { ok: true };
  });

export const deleteAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value) =>
    z
      .object({ table: z.enum(["services", "articles", "categories", "contact_requests"]), id: z.uuid() })
      .parse(value),
  )
  .handler(async ({ context, data }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Acesso não autorizado.");
    const { error } = await context.supabase.from(data.table).delete().eq("id", data.id);
    if (error) throw new Error("Não foi possível excluir.");
    return { ok: true };
  });

export const updateContact = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value) =>
    z.object({ id: z.uuid(), status: z.enum(["novo", "em atendimento", "atendido"]) }).parse(value),
  )
  .handler(async ({ context, data }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Acesso não autorizado.");
    const { error } = await context.supabase
      .from("contact_requests")
      .update({ status: data.status })
      .eq("id", data.id);
    if (error) throw new Error("Não foi possível atualizar.");
    return { ok: true };
  });

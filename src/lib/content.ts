import type { Database } from "@/integrations/supabase/types";

export type Service = Database["public"]["Tables"]["services"]["Row"];
export type Article = Database["public"]["Tables"]["articles"]["Row"];
export type ArticleWithCategory = Article & { categories: { name: string } | null };
export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type Settings = Database["public"]["Tables"]["site_settings"]["Row"];
export type ContactRequest = Database["public"]["Tables"]["contact_requests"]["Row"];

export const navigation = [
  { name: "Início", to: "/" },
  { name: "A empresa", to: "/a-empresa" },
  { name: "Serviços", to: "/servicos" },
  { name: "Conteúdos", to: "/conteudos" },
  { name: "Contato", to: "/contato" },
] as const;

export function pageHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} | CSR Contabilidade` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | CSR Contabilidade` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}

export function safeImage(url: string) {
  return url.startsWith("/__l5e/assets-v1/") || url.startsWith("https://") ? url : "";
}

export function instagramUrl(handle: string) {
  return `https://www.instagram.com/${encodeURIComponent(handle.replace(/^@/, ""))}/`;
}

export function formatDate(value: string | null) {
  if (!value) return "";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 160);
}

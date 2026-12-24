import type { PageContent } from "@/lib/service-content";

export type ServiceIconName = "scale" | "users" | "file-check" | "calculator" | "briefcase" | "chart";

export interface Service {
  id: string;
  slug: string;
  name: string;
  description: string;
  details: string;
  included: string | null;
  benefits: string;
  icon: ServiceIconName;
  position: number;
  image_url: string;
  page_content: PageContent | null;
  published: boolean;
  created_at: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category_id: string | null;
  image_url: string;
  published: boolean;
  reading_minutes: number;
  seo_title: string;
  seo_description: string;
  published_at: string | null;
  created_at: string;
}

export type ArticleWithCategory = Article & { categories: { name: string } | null };

export interface Category {
  id: string;
  name: string;
  created_at: string;
}

export interface Settings {
  id: number;
  name: string;
  description: string;
  logo_url: string;
  whatsapp: string;
  phone: string;
  email: string;
  address: string;
  instagram: string;
  hours: string;
  footer: string;
  history: string;
  mission: string;
  vision: string;
  values_text: string;
}

export interface ContactRequest {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: "novo" | "em atendimento" | "atendido";
  created_at: string;
}

export const navigation = [
  { name: "Início", to: "/" },
  { name: "A empresa", to: "/a-empresa" },
  { name: "Serviços", to: "/servicos" },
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

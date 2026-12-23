import { z } from "zod";

import { pageContentSchema } from "./service-content";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome.").max(100),
  email: z.email("Informe um e-mail válido.").max(254),
  phone: z.string().trim().min(8, "Informe seu telefone.").max(30),
  subject: z.string().trim().min(2, "Informe o assunto.").max(150),
  message: z.string().trim().min(10, "A mensagem precisa de pelo menos 10 caracteres.").max(5000),
  trap: z.string().max(200).default(""),
  startedAt: z.number(),
});

export function isHumanContact(input: { trap: string; startedAt: number }, now: number) {
  return !input.trap && now - input.startedAt >= 2500 && now - input.startedAt < 86400000;
}

const image = z.string().max(2000).refine(
  (value) => !value || value.startsWith("/__l5e/assets-v1/") || value.startsWith("https://"),
  "Use uma imagem HTTPS ou um asset do projeto.",
);
export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const slug = z.string().regex(slugPattern, "Use letras minúsculas, números e hífens.").max(160);

/** Limpa o texto digitado no campo de endereço. */
export function cleanSlugInput(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-/, "")
    .slice(0, 160);
}
const base = { id: z.uuid().optional() };

export const adminSaveSchema = z.discriminatedUnion("table", [
  z.object({
    table: z.literal("services"),
    value: z.object({
      ...base,
      slug,
      name: z.string().trim().min(2, "Informe o nome do serviço.").max(150),
      description: z.string().max(1000),
      details: z.string().max(15000),
      included: z.string().max(5000).optional(),
      benefits: z.string().max(5000),
      page_content: pageContentSchema.nullable().optional(),
      icon: z.enum(["scale", "users", "file-check", "calculator", "briefcase", "chart"]),
      image_url: image,
      published: z.boolean(),
      position: z.number().int().min(0).max(10000),
    }),
  }),
  z.object({
    table: z.literal("articles"),
    value: z.object({
      ...base,
      slug,
      title: z.string().trim().min(2).max(200),
      excerpt: z.string().max(1000),
      body: z.string().max(100000),
      category_id: z.uuid().nullable(),
      image_url: image,
      published: z.boolean(),
      reading_minutes: z.number().int().min(1).max(120),
      seo_title: z.string().max(200),
      seo_description: z.string().max(500),
    }),
  }),
  z.object({
    table: z.literal("categories"),
    value: z.object({ ...base, name: z.string().trim().min(2).max(100) }),
  }),
  z.object({
    table: z.literal("site_settings"),
    value: z.object({
      id: z.literal(1),
      name: z.string().trim().min(2, "Informe o nome do serviço.").max(150),
      description: z.string().max(2000),
      logo_url: image,
      whatsapp: z.string().max(30),
      phone: z.string().max(30),
      email: z.union([z.email(), z.literal("")]),
      address: z.string().max(500),
      instagram: z.string().regex(/^[a-zA-Z0-9_.@]*$/).max(100),
      hours: z.string().max(500),
      footer: z.string().max(1000),
      history: z.string().max(15000),
      mission: z.string().max(5000),
      vision: z.string().max(5000),
      values_text: z.string().max(5000),
    }),
  }),
]);

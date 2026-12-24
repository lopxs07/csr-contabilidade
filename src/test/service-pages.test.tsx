import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ServiceEditor } from "@/components/service-editor";
import { ServiceSections } from "@/components/service-sections";
import { defaultContent, pageContentSchema, resolveContent } from "@/lib/service-content";

const service = { id: "11111111-1111-4111-8111-111111111111", slug: "departamento-pessoal", name: "Departamento pessoal", description: "d", details: "", included: "", benefits: "", icon: "users" as const, image_url: "", published: true, position: 2, created_at: "", page_content: null };

vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });

const save = async (value: object, edit?: () => void, available = true) => {
  const onSave = vi.fn().mockResolvedValue(undefined);
  // Simula também linhas sem as colunas novas, como antes da migração.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  render(<ServiceEditor service={value as typeof service} open onOpenChange={() => {}} onSave={onSave} pageContentAvailable={available} />);
  edit?.();
  fireEvent.click(screen.getByText("Salvar serviço"));
  await waitFor(() => expect(onSave).toHaveBeenCalled());
  return onSave.mock.calls[0]![0].value;
};
const change = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("páginas de serviços", () => {
  afterEach(cleanup);

  it("tem seis conteúdos válidos, sem títulos repetidos nem a frase antiga", () => {
    const pages = Object.values(defaultContent);
    expect(pages).toHaveLength(6);
    pages.forEach((page) => expect(pageContentSchema.safeParse(page).success).toBe(true));
    const titles = pages.flatMap((p) => [p.headline, p.closingTitle, ...p.sections.map((s) => s.title)]);
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(pages.map((p) => p.sections.map((s) => s.layout).join())).size).toBe(6);
    expect(JSON.stringify(pages)).not.toContain("Atenção aos detalhes");
  });

  it("envia o conteúdo editado ao salvar e o recupera depois", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<ServiceEditor service={service} open onOpenChange={() => {}} onSave={onSave} />);
    fireEvent.change(screen.getByLabelText("Título principal da página"), { target: { value: "Novo título" } });
    fireEvent.click(screen.getByText("Salvar serviço"));
    await waitFor(() => expect(onSave).toHaveBeenCalled());
    const saved = onSave.mock.calls[0]![0].value.page_content;
    expect(resolveContent(service.slug, saved)?.headline).toBe("Novo título");
  });

  it("não grava o texto inicial nem regrava o salvo sem edição", async () => {
    expect(await save(service)).not.toHaveProperty("page_content");
    cleanup();
    expect(await save({ ...service, page_content: { headline: "Meu" } })).not.toHaveProperty("page_content");
  });

  it("mantém o texto visível quando o endereço muda", async () => {
    const value = await save(service, () => change("URL amigável (slug) *", "dp"));
    expect(value.page_content).toEqual(defaultContent["departamento-pessoal"]);
  });

  it("completa conteúdo parcial sem trocar pelo padrão e ignora formato desconhecido", async () => {
    expect(resolveContent(service.slug, { headline: "Meu" })?.headline).toBe("Meu");
    expect(await save({ ...service, page_content: { sections: "x" } })).not.toHaveProperty("page_content");
  });

  it("salva os campos básicos antes da migração, inclusive serviço novo", async () => {
    const { page_content: _, included: __, ...old } = service;
    const value = await save(old);
    expect(value).not.toHaveProperty("page_content");
    expect(value).not.toHaveProperty("included");
    cleanup();
    render(<ServiceEditor service={null} open onOpenChange={() => {}} onSave={vi.fn()} pageContentAvailable={false} />);
    expect(screen.queryByText("Personalizar a página deste serviço")).toBeNull();
    expect(screen.getByRole("status").textContent).toContain("0001_service_page_content.sql");
  });

  it("cria cada bloco como section direta, para a animação de rolagem", () => {
    const { container } = render(<ServiceSections sections={defaultContent[service.slug]!.sections} extra="x" />);
    expect([...container.children].every((child) => child.tagName === "SECTION")).toBe(true);
    expect(container.children).toHaveLength(4);
  });
});

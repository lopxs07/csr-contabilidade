import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { BrandLogo } from "@/components/brand-logo";
import { images } from "@/lib/images";

afterEach(cleanup);

describe("BrandLogo", () => {
  it("usa as duas logos oficiais nos temas claro e escuro", () => {
    const { container } = render(<BrandLogo />);
    const light = container.querySelector('[data-logo-variant="light"]');
    const dark = container.querySelector('[data-logo-variant="dark"]');

    expect(light).toHaveAttribute("src", images.logo);
    expect(light).toHaveClass("dark:hidden");
    expect(dark).toHaveAttribute("src", images.logoDark);
    expect(dark).toHaveClass("dark:block");
  });

  it("usa somente a versão escura sobre superfícies escuras", () => {
    render(<BrandLogo onDark />);
    expect(screen.getByRole("img", { name: "CSR Contabilidade" })).toHaveAttribute("src", images.logoDark);
  });

  it("recorre à logo azul e depois à marca em texto se a versão escura falhar", () => {
    render(<BrandLogo onDark />);
    fireEvent.error(screen.getByRole("img", { name: "CSR Contabilidade" }));

    const fallback = screen.getByRole("img", { name: "CSR Contabilidade" });
    expect(fallback).toHaveAttribute("src", images.logo);
    expect(fallback).toHaveClass("brand-logo-fallback");

    fireEvent.error(fallback);
    expect(screen.getByRole("img", { name: "CSR Contabilidade" }).tagName).toBe("SPAN");
    expect(screen.getByText("Contabilidade")).toBeVisible();
  });

  it("mantém a marca visível se a logo clara falhar", () => {
    const { container } = render(<BrandLogo />);
    const light = container.querySelector('[data-logo-variant="light"]');
    expect(light).not.toBeNull();
    fireEvent.error(light as Element);

    expect(container.querySelector(".brand-logo-text")).toHaveTextContent("CSRContabilidade");
  });
});

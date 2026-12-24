import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { readTheme, ThemeProvider, ThemeToggle } from "@/components/theme-provider";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  document.documentElement.classList.remove("dark");
});

describe("preferência de tema", () => {
  it("só aceita temas suportados", () => {
    expect(readTheme("dark")).toBe("dark");
    expect(readTheme("light")).toBe("light");
    expect(readTheme("invalid")).toBe("light");
  });

  it("alterna e mantém a preferência ao recarregar", async () => {
    render(<ThemeProvider><ThemeToggle /></ThemeProvider>);

    fireEvent.click(await screen.findByRole("button", { name: "Ativar modo escuro" }));

    await waitFor(() => expect(document.documentElement).toHaveClass("dark"));
    expect(window.localStorage.getItem("csr-theme")).toBe("dark");

    cleanup();
    render(<ThemeProvider><ThemeToggle /></ThemeProvider>);

    expect(await screen.findByRole("button", { name: "Ativar modo claro" })).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Ativar modo claro" }));

    await waitFor(() => expect(document.documentElement).not.toHaveClass("dark"));
    expect(window.localStorage.getItem("csr-theme")).toBe("light");
  });
});

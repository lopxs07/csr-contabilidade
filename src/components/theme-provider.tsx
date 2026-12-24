import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
export type Theme = "light" | "dark";
export function readTheme(value: string | null): Theme { return value === "dark" ? "dark" : "light"; }
const ThemeContext = createContext<{theme: Theme; toggle: () => void; ready: boolean}>({theme: "light", toggle: () => {}, ready: false});
export function ThemeProvider({ children }: {children: ReactNode}) {
  const [theme, setTheme] = useState<Theme>("light");
  const [ready, setReady] = useState(false);
  useEffect(() => { try { setTheme(readTheme(localStorage.getItem("csr-theme"))); } catch {} setReady(true); }, []);
  useEffect(() => { if (!ready) return; document.documentElement.classList.toggle("dark", theme === "dark"); try { localStorage.setItem("csr-theme", theme); } catch {} }, [theme, ready]);
  return <ThemeContext.Provider value={{theme, ready, toggle: () => setTheme(t => t === "dark" ? "light" : "dark")}}>{children}</ThemeContext.Provider>;
}
export function ThemeToggle() {
  const {theme, toggle, ready} = useContext(ThemeContext);
  if (!ready) return <span className="inline-block size-10" aria-hidden="true" />;
  return <Button variant="outline" size="icon" className="size-10 rounded-full border-border bg-secondary text-primary" onClick={toggle} aria-label={theme === "light" ? "Ativar modo escuro" : "Ativar modo claro"} title={theme === "light" ? "Modo escuro" : "Modo claro"}>{theme === "light" ? <Moon className="size-4" /> : <Sun className="size-4" />}</Button>;
}

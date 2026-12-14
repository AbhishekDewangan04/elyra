import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext(null);
const KEY = "elyra-theme";

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  const [system, setSystem] = useState("light");
  const [ready, setReady] = useState(false);
  const resolved = theme === "auto" ? system : theme;

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    setSystem(media.matches ? "dark" : "light");
    const stored = window.localStorage.getItem(KEY);
    setTheme(stored === "dark" || stored === "light" || stored === "auto" ? stored : "light");
    setReady(true);
    const onChange = (event) => setSystem(event.matches ? "dark" : "light");
    media.addEventListener?.("change", onChange);
    return () => media.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    root.classList.toggle("dark", resolved === "dark");
    root.style.colorScheme = resolved;
    window.localStorage.setItem(KEY, theme);
  }, [resolved, theme, ready]);

  const toggle = () => setTheme(resolved === "dark" ? "light" : "dark");

  return (
    <ThemeContext.Provider value={{ theme, resolved, setTheme, toggle }}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within <ThemeProvider>");
  return ctx;
}
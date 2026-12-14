import { db } from "@/lib/db";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

const SettingsContext = createContext(null);

const DEFAULTS = { memory_on: true, language: "English", explain_level: "normal", theme: "light", system_instructions: "" };

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const page = await db.Settings.list({ sort: "-created_date", limit: 1 });
      let record = page.items?.[0];
      if (!record) record = await db.Settings.create(DEFAULTS);
      setSettings(record);
    } catch {
      setSettings(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const update = useCallback(
    async (patch) => {
      setSettings((prev) => (prev ? { ...prev, ...patch } : prev));
      if (!settings?.id) return;
      await db.Settings.update(settings.id, patch);
    },
    [settings],
  );

  return (
    <SettingsContext.Provider value={{ settings, loading, update, reload: load }}>{children}</SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within <SettingsProvider>");
  return ctx;
}
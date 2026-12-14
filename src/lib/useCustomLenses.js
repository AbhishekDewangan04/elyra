import { db } from "@/lib/db";
import { useEffect, useState } from "react";
import { LENSES_CHANGED } from "@/lib/appEvents";

export default function useCustomLenses() {
  const [lenses, setLenses] = useState([]);

  useEffect(() => {
    const load = () =>
      db.CustomLens.list({ sort: "created_date", limit: 50 })
        .then((page) => setLenses(page.items ?? []))
        .catch(() => {});
    load();
    window.addEventListener(LENSES_CHANGED, load);
    return () => window.removeEventListener(LENSES_CHANGED, load);
  }, []);

  return lenses;
}
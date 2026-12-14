import { db } from "@/lib/db";
import { Brain, Loader2, Plus, Trash2 } from "lucide-react";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { LoadingBlock } from "@/components/common/States";
import { useSettings } from "@/lib/settings-context";
import { cn } from "@/lib/utils";

const MemoryGraph = lazy(() => import("@/components/memory/MemoryGraph"));

const CATEGORIES = ["Job", "Goal", "Style", "Preference", "Other"];

export default function MemoryBoard() {
  const { settings, update } = useSettings();
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fact, setFact] = useState("");
  const [category, setCategory] = useState("Preference");
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState("board");

  async function load() {
    const page = await db.Memory.list({ sort: "-created_date", limit: 200 });
    setMemories(page.items ?? []);
  }

  useEffect(() => {
    load()
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const grouped = useMemo(
    () =>
      CATEGORIES.map((name) => ({
        name,
        items: memories.filter((memory) => (memory.category || "Other") === name),
      })).filter((group) => group.items.length > 0),
    [memories],
  );

  async function add(event) {
    event.preventDefault();
    if (!fact.trim()) return;
    setSaving(true);
    try {
      const created = await db.Memory.create({ fact: fact.trim(), category });
      setMemories((prev) => [created, ...prev]);
      setFact("");
    } catch {
      toast("Couldn't save that memory");
    } finally {
      setSaving(false);
    }
  }

  async function remove(memory) {
    setMemories((prev) => prev.filter((item) => item.id !== memory.id));
    try {
      await db.Memory.delete(memory.id);
    } catch {
      toast("Couldn't delete that memory");
    }
  }

  async function toggleMemory() {
    await update({ memory_on: !settings?.memory_on });
  }

  const memoryOn = settings?.memory_on !== false;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <p className="mono-label">What Elyra remembers</p>
      <h1 className="mt-2 font-heading text-[28px] font-bold tracking-[-0.035em] text-ink sm:text-[34px]">
        Memory <span className="text-gradient">board.</span>
      </h1>
      <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-ink-soft">
        Elyra saves one durable fact per chat. Delete anything that no longer applies.
      </p>

      <div className="mt-4 inline-flex rounded-full border border-line bg-surface p-0.5">
        {[
          { id: "board", label: "Board" },
          { id: "graph", label: "Graph" },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            aria-pressed={tab === item.id}
            className={cn(
              "rounded-full px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition",
              tab === item.id ? "bg-lavender text-brandink" : "text-ink-muted hover:text-ink",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "graph" ? (
        <Suspense fallback={<LoadingBlock rows={3} className="mt-6" />}>
          <MemoryGraph memories={memories} onChanged={load} />
        </Suspense>
      ) : (
        <>
      <div className="panel mt-5 flex items-center gap-3 p-4">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-lavender text-brandink">
          <Brain className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-ink">Saving new memories</p>
          <p className="text-[12px] text-ink-muted">
            {memoryOn ? "On — one fact per chat is saved." : "Off — nothing new is saved."}
          </p>
        </div>
        <button
          type="button"
          onClick={toggleMemory}
          aria-pressed={memoryOn}
          className={cn(
            "ml-auto inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition",
            memoryOn ? "bg-brand-1" : "bg-line",
          )}
        >
          <span
            className={cn(
              "h-5 w-5 rounded-full bg-surface shadow transition-transform",
              memoryOn ? "translate-x-5" : "translate-x-0",
            )}
          />
        </button>
      </div>

      <form onSubmit={add} className="panel mt-3 flex flex-col gap-2 p-4 sm:flex-row sm:items-center">
        <input
          value={fact}
          onChange={(event) => setFact(event.target.value)}
          placeholder="Add a fact, e.g. I'm a product designer in Pune"
          aria-label="New memory"
          className="min-w-0 flex-1 rounded-xl border border-line bg-surface-2/50 px-3 py-2 text-[13px] text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-1/25"
        />
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label="Memory category"
          className="rounded-xl border border-line bg-surface px-3 py-2 text-[12.5px] text-ink-soft"
        >
          {CATEGORIES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <button
          type="submit"
          disabled={saving || !fact.trim()}
          className="btn-gradient inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-[12.5px] font-semibold disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />}
          Add
        </button>
      </form>

      {loading ? (
        <div className="mt-4 space-y-2">
          {[0, 1, 2].map((index) => (
            <div key={index} className="h-14 animate-pulse rounded-2xl bg-surface-2" />
          ))}
        </div>
      ) : grouped.length === 0 ? (
        <div className="panel mt-4 p-8 text-center">
          <p className="text-[13.5px] text-ink-soft">Nothing remembered yet.</p>
          <p className="mt-1 text-[12.5px] text-ink-muted">Chat naturally and Elyra will pick up what matters.</p>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          {grouped.map((group) => (
            <section key={group.name}>
              <p className="mono-label">
                {group.name} · {group.items.length}
              </p>
              <ul className="mt-2 space-y-1.5">
                {group.items.map((memory) => (
                  <li key={memory.id} className="panel flex items-start gap-3 px-4 py-3">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-1" />
                    <p className="flex-1 text-[13px] leading-relaxed text-ink">{memory.fact}</p>
                    <button
                      type="button"
                      onClick={() => remove(memory)}
                      aria-label="Delete memory"
                      className="text-ink-muted transition hover:text-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
        </>
      )}
    </div>
  );
}
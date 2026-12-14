import { db } from "@/lib/db";
import { useNavigate } from "@tanstack/react-router";
import { Copy, Loader2, Pencil, Plus, Search, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { copyText } from "@/lib/export";
import { ensureStarterPrompts } from "@/lib/starter-prompts";
import { cn } from "@/lib/utils";

const CATEGORIES = ["All", "Work", "Study", "Writing", "Money", "Career", "Code"];
const FORM_CATEGORIES = CATEGORIES.slice(1);
const EMPTY = { title: "", text: "", category: "Work" };

function PromptCard({ prompt, onUse, onCopy, onEdit, onRemove }) {
  return (
    <article className="panel lift flex flex-col p-4">
      <div className="flex items-start gap-2">
        <h3 className="font-heading text-[14px] font-semibold text-ink">{prompt.title}</h3>
        <span className="ml-auto shrink-0 rounded-full bg-surface-2 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-muted">
          {prompt.category}
        </span>
      </div>
      <p className="mt-2 line-clamp-3 text-[12.5px] leading-relaxed text-ink-soft">{prompt.text}</p>
      <div className="mt-auto flex items-center gap-1 border-t border-line pt-2.5">
        <button
          type="button"
          onClick={() => onUse(prompt)}
          className="inline-flex items-center gap-1.5 rounded-full bg-lavender px-2.5 py-1 text-[11.5px] font-medium text-brandink"
        >
          <Sparkles className="h-3 w-3" strokeWidth={2} /> Use
        </button>
        <button
          type="button"
          onClick={() => onCopy(prompt)}
          aria-label={`Copy ${prompt.title}`}
          className="ml-auto inline-flex h-7 w-7 items-center justify-center rounded-full text-ink-muted transition hover:text-ink"
        >
          <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
        <button
          type="button"
          onClick={() => onEdit(prompt)}
          aria-label={`Edit ${prompt.title}`}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full text-ink-muted transition hover:text-ink"
        >
          <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
        <button
          type="button"
          onClick={() => onRemove(prompt)}
          aria-label={`Delete ${prompt.title}`}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full text-ink-muted transition hover:text-danger"
        >
          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      </div>
    </article>
  );
}

export default function PromptLibrary() {
  const navigate = useNavigate();
  const [prompts, setPrompts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    ensureStarterPrompts()
      .then((items) => {
        if (alive) setPrompts(items ?? []);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const shown = useMemo(() => {
    const term = query.trim().toLowerCase();
    return prompts.filter(
      (prompt) =>
        (category === "All" || prompt.category === category) &&
        (!term || prompt.title?.toLowerCase().includes(term) || prompt.text?.toLowerCase().includes(term)),
    );
  }, [prompts, category, query]);

  function openNew() {
    setForm(EMPTY);
    setEditing({});
  }

  function openEdit(prompt) {
    setForm({ title: prompt.title, text: prompt.text, category: prompt.category || "Work" });
    setEditing(prompt);
  }

  async function save() {
    if (!form.title.trim() || !form.text.trim()) {
      toast("Add a title and the prompt text");
      return;
    }
    setSaving(true);
    try {
      if (editing?.id) {
        const updated = await db.Prompt.update(editing.id, form);
        setPrompts((prev) => prev.map((item) => (item.id === editing.id ? { ...item, ...updated } : item)));
      } else {
        const created = await db.Prompt.create(form);
        setPrompts((prev) => [created, ...prev]);
      }
      setEditing(null);
      toast("Prompt saved");
    } catch {
      toast("Couldn't save that prompt");
    } finally {
      setSaving(false);
    }
  }

  async function remove(prompt) {
    setPrompts((prev) => prev.filter((item) => item.id !== prompt.id));
    try {
      await db.Prompt.delete(prompt.id);
    } catch {
      toast("Couldn't delete that prompt");
    }
  }

  async function copy(prompt) {
    await copyText(prompt.text);
    toast("Copied to clipboard");
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mono-label">Reusable starting points</p>
          <h1 className="mt-2 font-heading text-[28px] font-bold tracking-[-0.035em] text-ink sm:text-[34px]">
            Prompt <span className="text-gradient">library.</span>
          </h1>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="btn-gradient inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold"
        >
          <Plus className="h-4 w-4" strokeWidth={2.2} /> New prompt
        </button>
      </div>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative sm:w-64">
          <Search
            className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search prompts"
            aria-label="Search prompts"
            className="w-full rounded-xl border border-line bg-surface py-2 pl-8 pr-3 text-[12.5px] text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-1/25"
          />
        </div>
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 text-[12px] font-medium transition",
                category === item
                  ? "border-brand-1/40 bg-lavender text-brandink"
                  : "border-line text-ink-soft hover:text-ink",
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {[0, 1, 2, 3].map((index) => (
            <div key={index} className="h-32 animate-pulse rounded-2xl bg-surface-2" />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <div className="panel mt-6 p-8 text-center">
          <p className="text-[13.5px] text-ink-soft">No prompts match that yet.</p>
          <button type="button" onClick={openNew} className="mt-3 text-[13px] font-semibold text-brandink">
            Add your first prompt
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {shown.map((prompt) => (
            <PromptCard
              key={prompt.id}
              prompt={prompt}
              onUse={(item) => navigate({ to: "/app", search: { q: item.text } })}
              onCopy={copy}
              onEdit={openEdit}
              onRemove={remove}
            />
          ))}
        </div>
      )}

      <Dialog open={Boolean(editing)} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="rounded-2xl border-line bg-surface sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading text-[18px]">
              {editing?.id ? "Edit prompt" : "New prompt"}
            </DialogTitle>
            <DialogDescription className="text-[12.5px] text-ink-muted">
              Saved to your library and reusable any time.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <input
              value={form.title}
              onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
              placeholder="Title"
              aria-label="Prompt title"
              className="w-full rounded-xl border border-line bg-surface-2/50 px-3 py-2 text-[13px] text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-1/25"
            />
            <textarea
              value={form.text}
              onChange={(event) => setForm((prev) => ({ ...prev, text: event.target.value }))}
              rows={5}
              placeholder="What should Elyra do?"
              aria-label="Prompt text"
              className="w-full resize-none rounded-xl border border-line bg-surface-2/50 px-3 py-2 text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-1/25"
            />
            <select
              value={form.category}
              onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))}
              aria-label="Category"
              className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-[13px] text-ink-soft"
            >
              {FORM_CATEGORIES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-line px-3.5 py-1.5 text-[12.5px] text-ink-soft"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="btn-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[12.5px] font-semibold disabled:opacity-70"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save prompt
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
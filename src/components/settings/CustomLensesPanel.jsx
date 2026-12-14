import { db } from "@/lib/db";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { refreshLenses } from "@/lib/appEvents";
import useCustomLenses from "@/lib/useCustomLenses";
import { cn } from "@/lib/utils";

const ICONS = ["sparkles", "code", "book", "pen", "scale", "briefcase", "wallet", "heart", "compass"];

const EMPTY = { name: "", prompt: "", icon: "sparkles" };

export default function CustomLensesPanel() {
  const lenses = useCustomLenses();
  const [draft, setDraft] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  function startNew() {
    setDraft(EMPTY);
    setEditingId(null);
    setOpen(true);
  }

  function startEdit(lens) {
    setDraft({ name: lens.name, prompt: lens.prompt, icon: lens.icon || "sparkles" });
    setEditingId(lens.id);
    setOpen(true);
  }

  async function save() {
    if (!draft.name.trim() || !draft.prompt.trim()) return;
    setBusy(true);
    try {
      const payload = { name: draft.name.trim(), prompt: draft.prompt.trim(), icon: draft.icon };
      if (editingId) await db.CustomLens.update(editingId, payload);
      else await db.CustomLens.create(payload);
      refreshLenses();
      setOpen(false);
      setDraft(EMPTY);
      setEditingId(null);
      toast(editingId ? "Lens updated" : "Lens created");
    } catch {
      toast("Couldn't save that lens");
    } finally {
      setBusy(false);
    }
  }

  async function remove(lens) {
    if (!window.confirm(`Delete the ${lens.name} lens?`)) return;
    await db.CustomLens.delete(lens.id);
    refreshLenses();
    toast("Lens deleted");
  }

  return (
    <div className="space-y-3">
      {lenses.length === 0 && (
        <p className="text-[12.5px] text-ink-muted">No custom lenses yet. Build one for the way you think.</p>
      )}

      <ul className="space-y-1.5">
        {lenses.map((lens) => (
          <li key={lens.id} className="flex items-center gap-2 rounded-xl border border-line bg-surface-2/50 px-3 py-2">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-medium text-ink">{lens.name}</span>
              <span className="block truncate text-[11.5px] text-ink-muted">{lens.prompt}</span>
            </span>
            <button
              type="button"
              onClick={() => startEdit(lens)}
              aria-label={`Edit ${lens.name}`}
              className="text-ink-muted transition hover:text-brandink"
            >
              <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => remove(lens)}
              aria-label={`Delete ${lens.name}`}
              className="text-ink-muted transition hover:text-danger"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </li>
        ))}
      </ul>

      {open ? (
        <div className="space-y-2 rounded-xl border border-line bg-surface-2/40 p-3">
          <Input
            value={draft.name}
            onChange={(event) => setDraft({ ...draft, name: event.target.value })}
            placeholder="Lens name"
            aria-label="Lens name"
            className="h-9"
          />
          <textarea
            value={draft.prompt}
            onChange={(event) => setDraft({ ...draft, prompt: event.target.value })}
            rows={3}
            placeholder="How should Elyra think in this lens?"
            aria-label="Lens instructions"
            className="w-full resize-none rounded-lg border border-line bg-surface px-2.5 py-2 text-[12.5px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-1/25"
          />
          <div className="flex flex-wrap gap-1">
            {ICONS.map((icon) => (
              <button
                key={icon}
                type="button"
                onClick={() => setDraft({ ...draft, icon })}
                className={cn(
                  "rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] transition",
                  draft.icon === icon
                    ? "border-brand-1/40 bg-lavender text-brandink"
                    : "border-line text-ink-muted hover:text-ink",
                )}
              >
                {icon}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={save}
              disabled={busy || !draft.name.trim() || !draft.prompt.trim()}
              className="btn-gradient inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold disabled:opacity-60"
            >
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save lens
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full border border-line px-3.5 py-1.5 text-[12.5px] text-ink-soft transition hover:text-ink"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-[12.5px] font-medium text-ink-soft transition hover:text-ink"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2} />
          New lens
        </button>
      )}
    </div>
  );
}
import { Pin, Plus, X } from "lucide-react";
import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export default function PinnedContext({ items, onChange }) {
  const [draft, setDraft] = useState("");
  const [open, setOpen] = useState(false);

  function add() {
    const value = draft.trim();
    if (!value || items.length >= 3) return;
    onChange([...items, value.slice(0, 400)]);
    setDraft("");
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Pinned context"
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] transition",
            items.length ? "border-brand-1/40 bg-lavender text-brandink" : "border-line text-ink-muted hover:text-ink",
          )}
        >
          <Pin className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
          Pinned {items.length ? `· ${items.length}` : ""}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[300px] rounded-2xl border-line bg-surface p-3">
        <p className="mono-label">Always in the prompt</p>
        <p className="mt-1 text-[11.5px] leading-relaxed text-ink-muted">Pin up to three snippets for this chat.</p>
        <ul className="mt-2 space-y-1.5">
          {items.map((item, index) => (
            <li key={`${item}-${index}`} className="flex items-start gap-2 rounded-xl bg-surface-2/70 px-2 py-1.5">
              <span className="line-clamp-2 flex-1 text-[12px] leading-snug text-ink-soft">{item}</span>
              <button
                type="button"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
                aria-label="Remove pinned snippet"
                className="shrink-0 text-ink-muted hover:text-danger"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
          {!items.length && <li className="text-[12px] text-ink-muted">Nothing pinned yet.</li>}
        </ul>
        {items.length < 3 && (
          <div className="mt-2 flex items-center gap-1.5 rounded-xl border border-line px-2 py-1.5">
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  add();
                }
              }}
              placeholder="A name, a budget, a rule…"
              aria-label="New pinned snippet"
              className="w-full bg-transparent text-[12px] text-ink placeholder:text-ink-muted focus:outline-none"
            />
            <button
              type="button"
              onClick={add}
              aria-label="Pin snippet"
              className="text-brandink disabled:opacity-40"
              disabled={!draft.trim()}
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
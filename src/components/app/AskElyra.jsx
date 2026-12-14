import { useServerFn } from "@tanstack/react-start";
import { Check, Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { formatError } from "@/lib/utils";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { captureNote } from "@/lib/server-fns";

export default function QuickCapture() {
  const capture = useServerFn(captureNote);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(null);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    if (!note.trim() || busy) return;
    setBusy(true);
    setError("");
    setSaved(null);
    try {
      const res = await capture({ data: { text: note.trim() } });
      setSaved(res);
      setNote("");
      toast(res.kind === "task" ? "Saved as a task" : "Saved to memory", { description: res.label });
    } catch (err) {
      setError(formatError(err, "That note didn't save. Check your connection and try again."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="btn-gradient press fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-semibold shadow-lg"
        >
          <Sparkles className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          Ask Elyra
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-md gap-0 rounded-2xl border-line bg-surface p-4">
        <DialogTitle className="font-heading text-[15px] font-semibold text-ink">Quick capture</DialogTitle>
        <DialogDescription className="mt-1 text-[12.5px] text-ink-muted">
          One line. Elyra files it as a memory or a task.
        </DialogDescription>

        {saved && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-success/30 bg-success/10 px-3 py-2">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" strokeWidth={2.4} aria-hidden="true" />
            <p className="text-[12.5px] leading-snug text-ink-soft">
              <span className="font-semibold text-ink">{saved.kind === "task" ? "Task" : "Memory"}</span> · {saved.label}
            </p>
          </div>
        )}
        {error && <p className="mt-3 rounded-lg bg-danger/10 px-3 py-2 text-[12.5px] text-danger">{error}</p>}

        <form onSubmit={submit} className="mt-3 flex items-center gap-2 rounded-xl border border-line bg-surface-2/60 px-3 py-2">
          <input
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Send the deck to Priya by Friday"
            aria-label="Quick capture note"
            autoFocus
            className="w-full bg-transparent text-[13px] text-ink placeholder:text-ink-muted focus:outline-none"
          />
          <button
            type="submit"
            disabled={busy || !note.trim()}
            aria-label="Save note"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-1 via-brand-2 to-brand-3 text-white disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" strokeWidth={2.4} />}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
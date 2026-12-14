import { useEffect, useState } from "react";
import { ArrowUp, Mic, Paperclip, Plus } from "lucide-react";
import { StatusChip } from "@/components/site/ui";

const USER_LINE = "Summarise this contract and flag anything risky.";
const AI_LINE =
  "Two clauses need a closer look: the 24-month lock-in and the auto-renewal. Here's the plain-English version, plus the three dates you should diarise.";

export default function WorkspaceMockup() {
  const [chars, setChars] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setChars(AI_LINE.length);
      return;
    }
    if (chars < AI_LINE.length) {
      const timer = setTimeout(() => setChars((c) => c + 1), 18);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => setChars(0), 4200);
    return () => clearTimeout(timer);
  }, [chars]);

  const typing = chars < AI_LINE.length;

  return (
    <div id="demo" className="relative mx-auto mt-14 w-full max-w-[960px] px-1">
      <div
        aria-hidden="true"
        className="absolute -left-2 top-10 z-20 rotate-[-4deg] rounded-full border border-line bg-surface px-3 py-1.5 shadow-[0_10px_24px_rgba(60,40,160,0.12)] sm:-left-6"
      >
        <span className="mono-label text-danger">Memory saved · 1 new fact</span>
      </div>
      <div
        aria-hidden="true"
        className="absolute -right-1 bottom-16 z-20 rotate-[3deg] rounded-full border border-line bg-surface px-3 py-1.5 shadow-[0_10px_24px_rgba(60,40,160,0.12)] sm:-right-5"
      >
        <span className="mono-label text-brandink">Lens · Coder</span>
      </div>

      <div className="panel overflow-hidden rounded-[22px] shadow-[0_30px_80px_rgba(60,40,160,0.16)]">
        <div className="flex h-11 items-center justify-between border-b border-line bg-surface-2/70 px-4">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-danger/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-warning/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-success/80" />
          </div>
          <span className="mono-label">Elyra / workspace</span>
          <StatusChip>Live</StatusChip>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[176px_1fr]">
          <div className="hidden flex-col gap-2 border-r border-line p-3 sm:flex" aria-hidden="true">
            <div className="h-8 rounded-lg bg-gradient-to-r from-brand-1 via-brand-2 to-brand-3 opacity-90" />
            <div className="h-6 rounded-md bg-surface-2" />
            <div className="mt-2 h-2 w-12 rounded-full bg-line" />
            <div className="h-6 rounded-md bg-lavender" />
            <div className="mt-2 h-2 w-14 rounded-full bg-line" />
            <div className="h-5 rounded-md bg-surface-2" />
            <div className="h-5 w-4/5 rounded-md bg-surface-2" />
            <div className="h-5 w-3/5 rounded-md bg-surface-2" />
          </div>

          <div className="p-4 sm:p-6">
            <div className="flex justify-end">
              <p className="max-w-[85%] rounded-2xl rounded-br-md bg-lavender px-3.5 py-2.5 text-[13px] leading-relaxed text-brandink">
                {USER_LINE}
              </p>
            </div>

            <div className="mt-4 flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-1 via-brand-2 to-brand-3 text-[10px] font-bold text-white"
              >
                E
              </span>
              <p className="min-h-[72px] text-[13px] leading-relaxed text-ink-soft">
                {AI_LINE.slice(0, chars)}
                {typing && <span className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-0.5 animate-blink bg-brand-1" />}
              </p>
            </div>

            {!typing && (
              <div className="mt-3 flex flex-wrap gap-1.5" aria-hidden="true">
                {["Verify this", "Branch from here", "Open canvas"].map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-line px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-5 flex items-center gap-2 rounded-2xl border border-line bg-surface-2/60 px-3 py-2.5">
              <Plus className="h-4 w-4 text-ink-muted" strokeWidth={1.75} aria-hidden="true" />
              <span className="flex-1 text-[13px] text-ink-muted">Ask anything…</span>
              <Paperclip className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.75} aria-hidden="true" />
              <Mic className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.75} aria-hidden="true" />
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-brand-1 via-brand-2 to-brand-3 text-white">
                <ArrowUp className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
              </span>
            </div>
          </div>
        </div>
      </div>
      <span className="sr-only">Preview of the Elyra workspace: a chat with memory and lenses enabled.</span>
    </div>
  );
}
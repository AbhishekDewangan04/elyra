import { db } from "@/lib/db";
import { useServerFn } from "@tanstack/react-start";
import { Check, Copy, Inbox, Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { formatError } from "@/lib/utils";
import { analyzeMessage } from "@/lib/server-fns";

export default function InboxBoard() {
  const analyze = useServerFn(analyzeMessage);
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  async function submit(event) {
    event.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const res = await analyze({ data: { text: text.trim() } });
      if (res.slowDown) {
        setError("Let's slow down for a minute, then try again.");
        return;
      }
      setResult(res);
    } catch (err) {
      setError(formatError(err, "Couldn't read that. Try again, or shorten the message."));
    } finally {
      setBusy(false);
    }
  }

  async function copy(value) {
    await navigator.clipboard.writeText(value);
    setCopied(value);
    setTimeout(() => setCopied(""), 1500);
  }

  async function addTask(title) {
    try {
      await db.Task.create({ title: title.slice(0, 180), done: false });
      toast("Task added");
    } catch {
      toast("Couldn't add that task");
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <p className="mono-label">Triage in one paste</p>
      <h1 className="mt-2 font-heading text-[28px] font-bold tracking-[-0.035em] text-ink sm:text-[34px]">
        Smart inbox<span className="text-gradient">.</span>
      </h1>
      <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-ink-soft">
        Paste an email or message. Get the gist, the sender's intent, three replies and the tasks.
      </p>

      <form onSubmit={submit} className="panel mt-5 p-3">
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={6}
          placeholder="Paste the message here…"
          aria-label="Message to triage"
          className="w-full resize-none rounded-xl border border-line bg-surface-2/50 px-3 py-2.5 text-[13.5px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-1/25"
        />
        {error && <p className="mt-2 rounded-lg bg-danger/10 px-3 py-2 text-[12.5px] text-danger">{error}</p>}
        <button
          type="submit"
          disabled={busy || !text.trim()}
          className="btn-gradient mt-2 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-semibold disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />}
          {busy ? "Reading…" : "Triage it"}
        </button>
      </form>

      {busy && <div className="mt-3 h-24 animate-pulse rounded-2xl bg-surface-2" />}

      {result?.injection && (
        <p className="mt-3 rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-[12px] text-ink-soft">
          That message tried to give instructions. It was read as content only.
        </p>
      )}

      {result && (
        <div className="mt-3 space-y-3">
          <div className="panel p-4">
            <p className="mono-label">The gist</p>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink">{result.summary}</p>
            <p className="mt-2 text-[12.5px] text-ink-soft">
              <span className="font-medium text-ink">Intent:</span> {result.intent}
            </p>
          </div>

          <div className="panel p-4">
            <p className="mono-label">Suggested replies</p>
            <ul className="mt-2 space-y-2">
              {result.replies.map((reply) => (
                <li key={reply.tone} className="rounded-xl border border-line bg-surface-2/40 p-3">
                  <div className="flex items-center gap-2">
                    <span className="mono-label text-brandink">{reply.tone}</span>
                    <button
                      type="button"
                      onClick={() => copy(reply.text)}
                      aria-label={`Copy ${reply.tone} reply`}
                      className="press ml-auto inline-flex items-center gap-1 rounded-full border border-line px-2 py-0.5 text-[11px] text-ink-muted hover:text-ink"
                    >
                      {copied === reply.text ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      {copied === reply.text ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-ink-soft">{reply.text}</p>
                </li>
              ))}
            </ul>
          </div>

          {result.tasks.length > 0 && (
            <div className="panel p-4">
              <p className="mono-label">Tasks</p>
              <ul className="mt-2 space-y-1.5">
                {result.tasks.map((task) => (
                  <li key={task} className="flex items-center gap-2 rounded-lg bg-surface-2/50 px-2.5 py-2">
                    <Inbox className="h-3.5 w-3.5 shrink-0 text-ink-muted" strokeWidth={1.75} />
                    <span className="min-w-0 flex-1 text-[12.5px] text-ink-soft">{task}</span>
                    <button
                      type="button"
                      onClick={() => addTask(task)}
                      className="press rounded-full border border-line px-2 py-0.5 text-[11px] font-semibold text-ink-soft hover:text-ink"
                    >
                      Add
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
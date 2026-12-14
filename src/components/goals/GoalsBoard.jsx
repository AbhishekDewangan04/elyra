import { db } from "@/lib/db";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Minus, Plus, Sparkles, Target, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import ProgressRing from "@/components/goals/ProgressRing";
import { goalCheckin } from "@/lib/server-fns";

export default function GoalsBoard() {
  const checkin = useServerFn(goalCheckin);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("10");
  const [unit, setUnit] = useState("sessions");
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    db.Goal.list({ sort: "created_date", limit: 30 })
      .then((page) => setGoals(page.items ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function add(event) {
    event.preventDefault();
    if (!title.trim()) return;
    setAdding(true);
    try {
      const record = await db.Goal.create({
        title: title.trim().slice(0, 120),
        target: Math.max(1, Number(target) || 1),
        progress: 0,
        unit: unit.trim() || "steps",
      });
      setGoals((prev) => [...prev, record]);
      setTitle("");
    } catch {
      toast("Couldn't add that goal");
    } finally {
      setAdding(false);
    }
  }

  async function step(goal, delta) {
    const next = Math.max(0, Math.min(goal.target ?? 1, (goal.progress ?? 0) + delta));
    setGoals((prev) => prev.map((item) => (item.id === goal.id ? { ...item, progress: next } : item)));
    try {
      await db.Goal.update(goal.id, { progress: next });
    } catch {
      toast("Couldn't save that");
    }
  }

  async function remove(goal) {
    setGoals((prev) => prev.filter((item) => item.id !== goal.id));
    try {
      await db.Goal.delete(goal.id);
    } catch {
      toast("Couldn't delete that goal");
    }
  }

  async function runCheckin() {
    setBusy(true);
    setNote("");
    try {
      const res = await checkin({
        data: {
          goals: goals.map((goal) => ({
            title: goal.title,
            target: goal.target,
            progress: goal.progress,
            unit: goal.unit,
          })),
        },
      });
      setNote(res.text);
    } catch {
      setNote("Couldn't run the check-in. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <p className="mono-label">{goals.length} tracked</p>
      <h1 className="mt-2 font-heading text-[28px] font-bold tracking-[-0.035em] text-ink sm:text-[34px]">
        Goals<span className="text-gradient">.</span>
      </h1>
      <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-ink-soft">
        Set a target, nudge the progress, and ask for a weekly check-in.
      </p>

      <form onSubmit={add} className="panel mt-5 flex flex-wrap items-center gap-2 p-3">
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. Run 40 km"
          aria-label="Goal title"
          className="min-w-0 flex-1 rounded-lg border border-line bg-surface-2/50 px-3 py-2 text-[13px] text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-1/25"
        />
        <input
          type="number"
          min="1"
          value={target}
          onChange={(event) => setTarget(event.target.value)}
          aria-label="Target"
          className="w-20 rounded-lg border border-line bg-surface-2/50 px-2.5 py-2 text-[12.5px] text-ink-soft focus:outline-none"
        />
        <input
          value={unit}
          onChange={(event) => setUnit(event.target.value)}
          aria-label="Unit"
          className="w-24 rounded-lg border border-line bg-surface-2/50 px-2.5 py-2 text-[12.5px] text-ink-soft focus:outline-none"
        />
        <button
          type="submit"
          disabled={adding || !title.trim()}
          className="btn-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-semibold disabled:opacity-60"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
          Add
        </button>
      </form>

      {loading ? (
        <div className="mt-4 space-y-2">
          {[0, 1, 2].map((index) => (
            <div key={index} className="h-20 animate-pulse rounded-xl bg-surface-2" />
          ))}
        </div>
      ) : goals.length === 0 ? (
        <div className="panel mt-4 p-8 text-center">
          <Target className="mx-auto h-5 w-5 text-ink-muted" strokeWidth={1.75} />
          <p className="mt-2 text-[13.5px] text-ink-soft">No goals yet.</p>
          <p className="mt-1 text-[12.5px] text-ink-muted">Add one above and it shows up in your daily brief.</p>
        </div>
      ) : (
        <ul className="mt-4 animate-rise space-y-2">
          {goals.map((goal) => {
            const percent = Math.round(((goal.progress ?? 0) / Math.max(1, goal.target ?? 1)) * 100);
            return (
              <li key={goal.id} className="panel flex items-center gap-3 p-3">
                <ProgressRing percent={percent} size={40} label={`${goal.title}: ${percent}%`} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-medium text-ink">{goal.title}</span>
                  <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                    {goal.progress ?? 0} / {goal.target ?? 1} {goal.unit}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => step(goal, -1)}
                  aria-label={`Reduce progress on ${goal.title}`}
                  className="press inline-flex h-7 w-7 items-center justify-center rounded-full border border-line text-ink-soft"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => step(goal, 1)}
                  aria-label={`Add progress to ${goal.title}`}
                  className="press inline-flex h-7 w-7 items-center justify-center rounded-full border border-line text-ink-soft"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => remove(goal)}
                  aria-label={`Delete ${goal.title}`}
                  className="text-ink-muted transition hover:text-danger"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <button
        type="button"
        onClick={runCheckin}
        disabled={busy}
        className="press mt-4 inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-[12.5px] font-semibold text-ink-soft transition hover:text-ink disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />}
        Weekly check-in
      </button>

      {note && (
        <div className="panel mt-3 p-4">
          <div className="chat-md">
            <ReactMarkdown>{note}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
}
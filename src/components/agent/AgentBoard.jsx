import { db } from "@/lib/db";
import { useServerFn } from "@tanstack/react-start";
import { Check, Circle, Loader2, Play, Route, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { draftPlan, runAgentStep } from "@/lib/server-fns";
import { cn, formatError } from "@/lib/utils";

export default function AgentBoard() {
  const draft = useServerFn(draftPlan);
  const stepFn = useServerFn(runAgentStep);
  const [goal, setGoal] = useState("");
  const [plan, setPlan] = useState(null);
  const [results, setResults] = useState([]);
  const [index, setIndex] = useState(-1);
  const [running, setRunning] = useState(false);
  const [drafting, setDrafting] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  useEffect(() => {
    db.AgentRun.list({ sort: "-created_date", limit: 5 })
      .then((page) => setHistory(page.items ?? []))
      .catch(() => {});
  }, []);

  async function makePlan(event) {
    event.preventDefault();
    if (!goal.trim()) return;
    setDrafting(true);
    setError("");
    setPlan(null);
    setResults([]);
    setIndex(-1);
    try {
      const res = await draft({ data: { goal: goal.trim() } });
      if (res.slowDown) {
        setError("Let's take a breather — try again in a minute.");
        return;
      }
      setPlan(res);
    } catch (err) {
      setError(formatError(err, "Couldn't draft a plan. Try again in a moment."));
    } finally {
      setDrafting(false);
    }
  }

  async function approve() {
    if (!plan) return;
    setRunning(true);
    setError("");
    setResults([]);
    let runId = "";
    try {
      const record = await db.AgentRun.create({ goal: plan.goal, steps: plan.steps, status: "running" });
      runId = record.id;
      const done = [];
      for (let i = 0; i < plan.steps.length; i += 1) {
        setIndex(i);
        const res = await stepFn({ data: { goal: plan.goal, step: plan.steps[i], done } });
        if (res.slowDown) {
          setError("Paused to keep things steady. Pick up again in a minute.");
          break;
        }
        done.push(res.text);
        setResults([...done]);
      }
      setIndex(plan.steps.length);
      await db.AgentRun.update(runId, {
        results: done,
        status: done.length === plan.steps.length ? "done" : "failed",
      });
      const page = await db.AgentRun.list({ sort: "-created_date", limit: 5 });
      setHistory(page.items ?? []);
    } catch (err) {
      setError(formatError(err, "A step failed. The plan is still here — try again."));
      if (runId) await db.AgentRun.update(runId, { results, status: "failed" }).catch(() => {});
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <p className="mono-label">Goal to done</p>
      <h1 className="mt-2 font-heading text-[28px] font-bold tracking-[-0.035em] text-ink sm:text-[34px]">
        Agent mode<span className="text-gradient">.</span>
      </h1>
      <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-ink-soft">
        State the goal. Elyra drafts the steps, you approve them, then it runs each one.
      </p>

      <form onSubmit={makePlan} className="panel mt-5 flex flex-wrap items-center gap-2 p-3">
        <input
          value={goal}
          onChange={(event) => setGoal(event.target.value)}
          placeholder="e.g. Plan a 3-day trip to Jaipur under ₹15,000"
          aria-label="Your goal"
          className="min-w-0 flex-1 rounded-lg border border-line bg-surface-2/50 px-3 py-2 text-[13px] text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-1/25"
        />
        <button
          type="submit"
          disabled={drafting || !goal.trim()}
          className="btn-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-semibold disabled:opacity-60"
        >
          {drafting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Route className="h-3.5 w-3.5" strokeWidth={2} />}
          Draft plan
        </button>
      </form>

      {error && <p className="mt-3 rounded-lg bg-danger/10 px-3 py-2 text-[12.5px] text-danger">{error}</p>}

      {plan && (
        <div className="panel mt-4 p-4">
          <p className="mono-label">Plan · {plan.steps.length} steps</p>
          <ol className="mt-2 space-y-1.5">
            {plan.steps.map((item, position) => {
              const complete = index > position || (index === plan.steps.length && results[position]);
              const current = running && index === position;
              return (
                <li key={item} className="flex items-start gap-2 text-[13px]">
                  {complete ? (
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" strokeWidth={2.5} />
                  ) : current ? (
                    <Loader2 className="mt-0.5 h-3.5 w-3.5 shrink-0 animate-spin text-brand-1" />
                  ) : (
                    <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-muted" strokeWidth={1.75} />
                  )}
                  <span className={cn(complete ? "text-ink-muted" : "text-ink")}>
                    {position + 1}. {item}
                  </span>
                </li>
              );
            })}
          </ol>
          <button
            type="button"
            onClick={approve}
            disabled={running || index === plan.steps.length}
            className="btn-gradient mt-3 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-semibold disabled:opacity-60"
          >
            {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" strokeWidth={2} />}
            {running ? "Running…" : index === plan.steps.length ? "Done" : "Approve and run"}
          </button>
        </div>
      )}

      {results.length > 0 && (
        <div className="panel mt-3 p-4">
          <p className="mono-label">Result</p>
          <div className="chat-md mt-2">
            <ReactMarkdown>{results[results.length - 1]}</ReactMarkdown>
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div className="mt-6">
          <p className="mono-label">Recent runs</p>
          <ul className="mt-2 space-y-1.5">
            {history.map((run) => (
              <li key={run.id} className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-brand-1" strokeWidth={1.75} />
                <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink-soft">{run.goal}</span>
                <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-muted">
                  {run.status} · {run.steps?.length ?? 0}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
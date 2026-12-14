import { db } from "@/lib/db";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import OnboardingChecklist from "@/components/app/OnboardingChecklist";
import ProgressRing from "@/components/goals/ProgressRing";
import { ensureStarterPrompts } from "@/lib/starter-prompts";

function greetingFor(hour) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function EmptyState({ name, onPick }) {
  const [prompts, setPrompts] = useState([]);
  const [memories, setMemories] = useState([]);
  const [capsules, setCapsules] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [goals, setGoals] = useState([]);
  const [greeting, setGreeting] = useState("Hello");

  useEffect(() => {
    setGreeting(greetingFor(new Date().getHours()));
    Promise.all([
      ensureStarterPrompts().then((items) => ({ items: (items ?? []).slice(0, 4) })),
      db.Memory.list({ sort: "-created_date", limit: 3 }),
      db.Capsule.filter({ opened: false }, { limit: 10 }).catch(() => null),
      db.Task.filter({ done: false }, { limit: 3 }).catch(() => null),
    ])
      .then(([promptPage, memoryPage, capsulePage, taskPage]) => {
        setPrompts(promptPage.items ?? []);
        setMemories(memoryPage.items ?? []);
        const day = new Date().toISOString().slice(0, 10);
        setCapsules((capsulePage?.items ?? []).filter((capsule) => capsule.open_date && capsule.open_date <= day));
        setTasks(taskPage?.items ?? []);
      })
      .catch(() => {});
    db.Goal.list({ limit: 20 })
      .then((page) => setGoals(page.items ?? []))
      .catch(() => {});
  }, []);

  const goalPercent = goals.length
    ? Math.round(
        goals.reduce(
          (sum, goal) => sum + Math.min(100, ((goal.progress ?? 0) / Math.max(1, goal.target ?? 1)) * 100),
          0,
        ) / goals.length,
      )
    : 0;

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="text-center">
        <h1 className="font-heading text-[30px] font-bold tracking-[-0.035em] text-ink sm:text-[38px]">
          {greeting}, <span className="text-gradient">{name}</span>.
        </h1>
        <p className="mono-label mt-3">What should we work on?</p>
      </div>

      <OnboardingChecklist />

      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        {prompts.map((prompt) => (
          <button
            key={prompt.id}
            type="button"
            onClick={() => onPick(prompt.text)}
            className="panel lift group flex flex-col gap-1.5 p-4 text-left"
          >
            <span className="flex items-center gap-2">
              <span className="mono-label text-[10px] text-brandink">{prompt.category}</span>
              <ArrowUpRight
                className="ml-auto h-3.5 w-3.5 text-ink-muted opacity-0 transition group-hover:opacity-100"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </span>
            <span className="font-heading text-[14px] font-semibold text-ink">{prompt.title}</span>
            <span className="line-clamp-2 text-[12.5px] leading-relaxed text-ink-soft">{prompt.text}</span>
          </button>
        ))}
        {prompts.length === 0 && (
          <div className="panel p-4 text-[13px] text-ink-muted sm:col-span-2">
            Your prompt library is empty. Add one from the prompt library page.
          </div>
        )}
      </div>

      <div className="panel mt-3 flex flex-col gap-2 p-4 sm:flex-row sm:items-center">
        <span className="inline-flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-brand-1" strokeWidth={1.75} aria-hidden="true" />
          <span className="mono-label">Daily brief</span>
        </span>
        <span className="h-px flex-1 bg-line" />
        {goals.length > 0 && (
          <span className="flex items-center gap-2">
            <ProgressRing percent={goalPercent} size={30} label={`${goalPercent}% of goals done`} />
            <span className="text-[12px] text-ink-soft">{goalPercent}% of goals</span>
          </span>
        )}
        {memories.length ? (
          <p className="text-[12.5px] text-ink-soft">
            {memories.length} saved {memories.length === 1 ? "fact" : "facts"} · focus:{" "}
            <span className="font-medium text-ink">{memories[0].fact}</span>
          </p>
        ) : (
          <p className="text-[12.5px] text-ink-soft">Nothing saved yet. Tell me a goal and I'll remember it.</p>
        )}
      </div>

      {(capsules.length > 0 || tasks.length > 0) && (
        <div className="panel mt-3 grid gap-3 p-4 sm:grid-cols-2">
          {capsules.length > 0 && (
            <div>
              <p className="mono-label">Capsules ready · {capsules.length}</p>
              <ul className="mt-1.5 space-y-1">
                {capsules.slice(0, 2).map((capsule) => (
                  <li key={capsule.id} className="line-clamp-2 text-[12.5px] leading-relaxed text-ink-soft">
                    · {capsule.note}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {tasks.length > 0 && (
            <div>
              <p className="mono-label">Open tasks · {tasks.length}</p>
              <ul className="mt-1.5 space-y-1">
                {tasks.slice(0, 3).map((task) => (
                  <li key={task.id} className="truncate text-[12.5px] text-ink-soft">
                    · {task.title}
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
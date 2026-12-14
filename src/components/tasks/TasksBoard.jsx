import { db } from "@/lib/db";
import { CalendarDays, Check, ListChecks, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const FILTERS = [
  { id: "open", label: "Open" },
  { id: "done", label: "Done" },
  { id: "all", label: "All" },
];

export default function TasksBoard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("open");
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [adding, setAdding] = useState(false);

  async function load() {
    try {
      const page = await db.Task.list({ sort: "created_date", limit: 200 });
      setTasks(page.items ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load().catch(() => setLoading(false));
  }, []);

  async function add(event) {
    event.preventDefault();
    if (!title.trim()) return;
    setAdding(true);
    try {
      const record = await db.Task.create({
        title: title.trim(),
        done: false,
        ...(due ? { due } : {}),
      });
      setTasks((prev) => [...prev, record]);
      setTitle("");
      setDue("");
    } catch {
      toast("Couldn't add that task");
    } finally {
      setAdding(false);
    }
  }

  async function toggle(task) {
    setTasks((prev) => prev.map((item) => (item.id === task.id ? { ...item, done: !item.done } : item)));
    try {
      await db.Task.update(task.id, { done: !task.done });
    } catch {
      toast("Couldn't update that task");
    }
  }

  async function remove(task) {
    setTasks((prev) => prev.filter((item) => item.id !== task.id));
    try {
      await db.Task.delete(task.id);
      toast("Task deleted", {
        action: {
          label: "Undo",
          onClick: async () => {
            const record = await db.Task.create({
              title: task.title,
              done: task.done,
              ...(task.due ? { due: task.due } : {}),
              ...(task.conversation_id ? { conversation_id: task.conversation_id } : {}),
            });
            setTasks((prev) => [...prev, record]);
          },
        },
      });
    } catch {
      toast("Couldn't delete that task");
    }
  }

  const visible = tasks.filter((task) => (filter === "all" ? true : filter === "done" ? task.done : !task.done));
  const openCount = tasks.filter((task) => !task.done).length;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <p className="mono-label">{openCount} open</p>
      <h1 className="mt-2 font-heading text-[28px] font-bold tracking-[-0.035em] text-ink sm:text-[34px]">
        Tasks<span className="text-gradient">.</span>
      </h1>
      <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-ink-soft">
        Action items pulled from your chats, plus anything you add yourself.
      </p>

      <form onSubmit={add} className="panel mt-5 flex flex-wrap items-center gap-2 p-3">
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Add a task…"
          aria-label="New task"
          className="min-w-0 flex-1 rounded-lg border border-line bg-surface-2/50 px-3 py-2 text-[13px] text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-1/25"
        />
        <input
          type="date"
          value={due}
          onChange={(event) => setDue(event.target.value)}
          aria-label="Due date"
          className="rounded-lg border border-line bg-surface-2/50 px-2.5 py-2 text-[12.5px] text-ink-soft focus:outline-none"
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

      <div className="mt-4 flex gap-1.5">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={cn(
              "rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition",
              filter === item.id
                ? "border-brand-1/40 bg-lavender text-brandink"
                : "border-line text-ink-muted hover:text-ink",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="mt-4 space-y-2">
          {[0, 1, 2].map((index) => (
            <div key={index} className="h-14 animate-pulse rounded-xl bg-surface-2" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="panel mt-4 p-8 text-center">
          <ListChecks className="mx-auto h-5 w-5 text-ink-muted" strokeWidth={1.75} />
          <p className="mt-2 text-[13.5px] text-ink-soft">
            {filter === "done" ? "Nothing finished yet." : "No tasks here."}
          </p>
          <p className="mt-1 text-[12.5px] text-ink-muted">
            Ask Elyra for action items under any answer to fill this list.
          </p>
        </div>
      ) : (
        <ul className="mt-4 animate-rise space-y-1.5">
          {visible.map((task) => (
            <li
              key={task.id}
              className="flex items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2.5"
            >
              <button
                type="button"
                onClick={() => toggle(task)}
                aria-label={task.done ? `Mark ${task.title} as open` : `Mark ${task.title} as done`}
                className={cn(
                  "inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[6px] border transition",
                  task.done ? "border-brand-1 bg-brand-1 text-white" : "border-line text-transparent hover:border-brand-1/50",
                )}
              >
                <Check className="h-3 w-3" strokeWidth={3} />
              </button>
              <span className="min-w-0 flex-1">
                <span
                  className={cn(
                    "block truncate text-[13.5px]",
                    task.done ? "text-ink-muted line-through" : "text-ink",
                  )}
                >
                  {task.title}
                </span>
                {task.due && (
                  <span className="mt-0.5 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                    <CalendarDays className="h-2.5 w-2.5" strokeWidth={1.75} />
                    {task.due}
                  </span>
                )}
              </span>
              <button
                type="button"
                onClick={() => remove(task)}
                aria-label={`Delete ${task.title}`}
                className="text-ink-muted transition hover:text-danger"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
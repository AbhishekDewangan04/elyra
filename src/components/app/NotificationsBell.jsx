import { db } from "@/lib/db";
import { Link } from "@tanstack/react-router";
import { Bell, CalendarClock, Flame, PackageOpen } from "lucide-react";
import { useEffect, useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useSettings } from "@/lib/settings-context";

function inQuietHours(settings) {
  if (!settings?.quiet_hours) return false;
  const start = Number(settings.quiet_start ?? 22);
  const end = Number(settings.quiet_end ?? 7);
  const hour = new Date().getHours();
  return start <= end ? hour >= start && hour < end : hour >= start || hour < end;
}

export default function NotificationsBell() {
  const { settings } = useSettings();
  const [items, setItems] = useState([]);
  const [quiet, setQuiet] = useState(false);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    setQuiet(inQuietHours(settings));
    Promise.all([
      db.Capsule.filter({ opened: false }, { limit: 10 }).catch(() => null),
      db.Task.filter({ done: false }, { limit: 20 }).catch(() => null),
      db.Badge.list({ limit: 5 }).catch(() => null),
    ])
      .then(([capsulePage, taskPage, badgePage]) => {
        const list = [];
        const capsules = (capsulePage?.items ?? []).filter((capsule) => capsule.open_date && capsule.open_date <= today);
        if (capsules.length && settings?.notify_capsules !== false) {
          list.push({
            id: "capsule",
            icon: PackageOpen,
            label: `${capsules.length} time capsule${capsules.length === 1 ? "" : "s"} ready`,
            body: capsules[0].note,
            to: "/app/tools",
          });
        }
        const due = (taskPage?.items ?? []).filter((task) => task.due && task.due <= today);
        if (due.length && settings?.notify_tasks !== false) {
          list.push({
            id: "tasks",
            icon: CalendarClock,
            label: `${due.length} task${due.length === 1 ? "" : "s"} due today`,
            body: due[0].title,
            to: "/app/tasks",
          });
        }
        const streak = (badgePage?.items ?? []).find((badge) => badge.key === "streak_7");
        if (streak && settings?.notify_streak !== false) {
          list.push({
            id: "streak",
            icon: Flame,
            label: "Your 7-day streak is alive",
            body: "One chat today keeps it going.",
            to: "/app",
          });
        }
        setItems(list);
      })
      .catch(() => {});
  }, [settings?.notify_capsules, settings?.notify_tasks, settings?.notify_streak, settings?.quiet_hours, settings?.quiet_start, settings?.quiet_end]);

  const visible = quiet ? [] : items;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={visible.length ? `Notifications, ${visible.length} new` : "Notifications"}
          className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-ink-soft transition hover:text-ink"
        >
          <Bell className="h-4 w-4" strokeWidth={1.75} />
          {visible.length > 0 && (
            <span className="absolute right-1.5 top-1.5 inline-flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-brand-1 px-1 font-mono text-[9px] font-bold text-white">
              {visible.length}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 rounded-2xl border-line bg-surface p-2">
        <p className="mono-label px-1.5 py-1">Reminders</p>
        {quiet && (
          <p className="rounded-lg bg-surface-2/70 px-2 py-2 text-[12px] text-ink-muted">
            Quiet hours are on. Reminders wait until {settings?.quiet_end ?? 7}:00.
          </p>
        )}
        {!quiet && visible.length === 0 && (
          <p className="px-2 py-3 text-[12.5px] text-ink-muted">Nothing needs you right now.</p>
        )}
        <ul className="mt-1 space-y-1">
          {visible.map((item) => (
            <li key={item.id}>
              <Link to={item.to} className="flex items-start gap-2 rounded-lg px-2 py-1.5 transition hover:bg-surface-2">
                <item.icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-1" strokeWidth={1.75} aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block text-[12.5px] font-medium text-ink">{item.label}</span>
                  <span className="line-clamp-2 block text-[11.5px] text-ink-muted">{item.body}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <Link
          to="/app/settings"
          className="mt-1 block rounded-lg px-2 py-1.5 text-[12px] font-medium text-brandink hover:underline"
        >
          Reminder settings
        </Link>
      </PopoverContent>
    </Popover>
  );
}
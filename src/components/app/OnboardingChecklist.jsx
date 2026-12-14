import { db } from "@/lib/db";
import confetti from "canvas-confetti";
import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { useSettings } from "@/lib/settings-context";
import { cn } from "@/lib/utils";

const ITEMS = [
  { id: "lens", label: "Pick a lens for a chat" },
  { id: "memory", label: "Save one memory" },
  { id: "compare", label: "Try Compare" },
  { id: "install", label: "Install Elyra" },
];

export default function OnboardingChecklist() {
  const { settings, update } = useSettings();
  const [done, setDone] = useState({});
  const [burst, setBurst] = useState(false);

  useEffect(() => {
    Promise.all([
      db.Conversation.count({ persona: { $ne: "general" } }).catch(() => 0),
      db.Memory.count({}).catch(() => 0),
    ])
      .then(([lensed, memories]) => {
        const installed =
          window.matchMedia?.("(display-mode: standalone)").matches ||
          window.localStorage.getItem("elyra-installed") === "1";
        setDone({
          lens: lensed > 0,
          memory: memories > 0,
          compare: Boolean(settings?.used_compare),
          install: Boolean(installed),
        });
      })
      .catch(() => {});
  }, [settings?.used_compare]);

  const score = ITEMS.filter((item) => done[item.id]).length;
  const percent = Math.round((score / ITEMS.length) * 100);

  useEffect(() => {
    if (percent < 100 || burst || settings?.checklist_done) return;
    setBurst(true);
    confetti({ particleCount: 90, spread: 70, origin: { y: 0.7 }, disableForReducedMotion: true });
    update({ checklist_done: true });
  }, [percent, burst, settings?.checklist_done, update]);

  if (percent === 100) return null;

  return (
    <div className="panel mt-3 p-4">
      <div className="flex items-center gap-2">
        <span className="mono-label">Getting started</span>
        <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
          {score}/{ITEMS.length}
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <span
          className="block h-full rounded-full bg-gradient-to-r from-brand-1 via-brand-2 to-brand-3 transition-[width] duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
      <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
        {ITEMS.map((item) => (
          <li key={item.id} className="flex items-center gap-2 text-[12.5px]">
            <span
              className={cn(
                "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                done[item.id] ? "border-brand-1 bg-brand-1 text-white" : "border-line text-transparent",
              )}
            >
              <Check className="h-2.5 w-2.5" strokeWidth={3} />
            </span>
            <span className={done[item.id] ? "text-ink-muted line-through" : "text-ink-soft"}>{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
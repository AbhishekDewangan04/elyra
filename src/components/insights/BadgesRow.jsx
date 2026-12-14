import { Flame, Lock, MessageSquare, Users } from "lucide-react";
import { BADGES } from "@/lib/badges";
import { cn } from "@/lib/utils";

const ICONS = { streak_7: Flame, messages_100: MessageSquare, first_council: Users, first_capsule: Lock };

export default function BadgesRow({ earned = [] }) {
  const byKey = Object.fromEntries(earned.map((badge) => [badge.key, badge]));

  return (
    <div className="panel mt-3 p-4">
      <p className="mono-label">
        Achievements · {Object.keys(byKey).length}/{BADGES.length}
      </p>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {BADGES.map((badge) => {
          const Icon = ICONS[badge.key] ?? Lock;
          const record = byKey[badge.key];
          return (
            <span
              key={badge.key}
              title={record ? `Earned ${record.earned_date ?? ""}` : badge.hint}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em]",
                record ? "border-brand-1/40 bg-lavender text-brandink" : "border-line text-ink-muted",
              )}
            >
              <Icon className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
              {badge.label}
            </span>
          );
        })}
      </div>
    </div>
  );
}
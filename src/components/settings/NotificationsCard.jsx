import { useSettings } from "@/lib/settings-context";
import { cn } from "@/lib/utils";

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);

function Toggle({ on, onChange, label }) {
  return (
    <button
      type="button"
      onClick={onChange}
      aria-pressed={on}
      aria-label={label}
      className={cn("inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition", on ? "bg-brand-1" : "bg-line")}
    >
      <span className={cn("h-5 w-5 rounded-full bg-surface shadow transition-transform", on ? "translate-x-5" : "translate-x-0")} />
    </button>
  );
}

export default function NotificationsCard() {
  const { settings, update } = useSettings();

  return (
    <div className="space-y-3">
      {[
        { key: "notify_capsules", label: "Time capsules that are ready" },
        { key: "notify_tasks", label: "Tasks that fall due" },
        { key: "notify_streak", label: "Streak reminders" },
      ].map((row) => (
        <div key={row.key} className="flex items-center gap-3">
          <p className="min-w-0 flex-1 text-[13px] text-ink">{row.label}</p>
          <Toggle
            on={settings?.[row.key] !== false}
            onChange={() => update({ [row.key]: settings?.[row.key] === false })}
            label={row.label}
          />
        </div>
      ))}

      <div className="flex items-center gap-3 border-t border-line pt-3">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-ink">Quiet hours</p>
          <p className="text-[12px] text-ink-muted">Hold reminders while you're off.</p>
        </div>
        <Toggle
          on={Boolean(settings?.quiet_hours)}
          onChange={() => update({ quiet_hours: !settings?.quiet_hours })}
          label="Quiet hours"
        />
      </div>

      {settings?.quiet_hours && (
        <div className="flex items-center gap-2">
          <select
            aria-label="Quiet hours start"
            value={settings?.quiet_start ?? 22}
            onChange={(event) => update({ quiet_start: Number(event.target.value) })}
            className="rounded-lg border border-line bg-surface px-2 py-1.5 font-mono text-[11px] text-ink-soft"
          >
            {HOURS.map((hour) => (
              <option key={hour} value={hour}>
                {String(hour).padStart(2, "0")}:00
              </option>
            ))}
          </select>
          <span className="text-[12px] text-ink-muted">to</span>
          <select
            aria-label="Quiet hours end"
            value={settings?.quiet_end ?? 7}
            onChange={(event) => update({ quiet_end: Number(event.target.value) })}
            className="rounded-lg border border-line bg-surface px-2 py-1.5 font-mono text-[11px] text-ink-soft"
          >
            {HOURS.map((hour) => (
              <option key={hour} value={hour}>
                {String(hour).padStart(2, "0")}:00
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
import { Eraser, Languages, ListTree, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const COMMANDS = [
  { id: "summarize", label: "/summarize", hint: "Recap this chat", icon: ListTree },
  { id: "translate", label: "/translate", hint: "Translate the last reply", icon: Languages },
  { id: "lens", label: "/lens", hint: "Switch lens", icon: Sparkles },
  { id: "clear", label: "/clear", hint: "Start a fresh chat", icon: Eraser },
];

export default function SlashMenu({ value, onPick }) {
  const term = value.trim().toLowerCase();
  const matches = COMMANDS.filter((command) => command.label.startsWith(term));
  if (!matches.length) return null;

  return (
    <div className="absolute bottom-full left-0 z-20 mb-2 w-64 overflow-hidden rounded-xl border border-line bg-surface p-1 shadow-[0_16px_40px_rgba(60,40,160,0.14)]">
      <p className="mono-label px-2 py-1">Commands</p>
      {matches.map((command) => (
        <button
          key={command.id}
          type="button"
          onClick={() => onPick(`${command.label} `)}
          className={cn(
            "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[12.5px] text-ink-soft transition hover:bg-surface-2 hover:text-ink",
          )}
        >
          <command.icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span className="font-mono text-[11px] text-ink">{command.label}</span>
          <span className="ml-auto truncate text-[11px] text-ink-muted">{command.hint}</span>
        </button>
      ))}
    </div>
  );
}
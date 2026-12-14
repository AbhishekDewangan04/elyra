import { cn } from "@/lib/utils";

const STYLES = [
  { id: "short", label: "Short" },
  { id: "detailed", label: "Detailed" },
  { id: "steps", label: "Steps" },
  { id: "eli12", label: "ELI12" },
];

export default function AnswerStyle({ value, onChange }) {
  return (
    <div className="inline-flex items-center rounded-full border border-line p-0.5" role="group" aria-label="Answer style">
      {STYLES.map((style) => (
        <button
          key={style.id}
          type="button"
          onClick={() => onChange(style.id)}
          aria-pressed={value === style.id}
          className={cn(
            "press rounded-full px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] transition",
            value === style.id ? "bg-lavender text-brandink" : "text-ink-muted hover:text-ink",
          )}
        >
          {style.label}
        </button>
      ))}
    </div>
  );
}
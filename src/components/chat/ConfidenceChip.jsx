import { cn } from "@/lib/utils";

const STYLES = {
  high: "border-success/40 bg-success/10 text-success",
  medium: "border-warning/40 bg-warning/10 text-warning",
  low: "border-danger/40 bg-danger/10 text-danger",
};

export default function ConfidenceChip({ level, reason }) {
  return (
    <span
      title={reason || "How sure Elyra is about this answer"}
      className={cn(
        "mt-2 inline-flex cursor-help items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em]",
        STYLES[level] ?? STYLES.medium,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {level} confidence
    </span>
  );
}
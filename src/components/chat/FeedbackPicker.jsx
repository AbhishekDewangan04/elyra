import { ThumbsDown } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const REASONS = [
  { id: "wrong", label: "Wrong" },
  { id: "too_long", label: "Too long" },
  { id: "off_tone", label: "Off-tone" },
  { id: "unsafe", label: "Unsafe" },
];

export default function FeedbackPicker({ active, onPick }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          title="Not quite"
          aria-label="Tell Elyra what went wrong"
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11.5px] transition hover:bg-surface-2 hover:text-ink",
            active ? "text-brandink" : "text-ink-muted",
          )}
        >
          <ThumbsDown className={cn("h-3.5 w-3.5", active && "fill-current")} strokeWidth={1.75} aria-hidden="true" />
          <span className="hidden sm:inline">Not quite</span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-56 rounded-2xl border-line bg-surface p-2">
        <p className="mono-label px-1 pb-1.5">What went wrong?</p>
        <div className="grid grid-cols-2 gap-1">
          {REASONS.map((reason) => (
            <button
              key={reason.id}
              type="button"
              onClick={() => onPick(reason.id)}
              className={cn(
                "press rounded-lg border px-2 py-1.5 text-[12px] font-medium transition",
                active === reason.id
                  ? "border-brand-1/40 bg-lavender text-brandink"
                  : "border-line text-ink-soft hover:text-ink",
              )}
            >
              {reason.label}
            </button>
          ))}
        </div>
        <p className="mt-1.5 px-1 text-[11px] leading-snug text-ink-muted">Used to tune how Elyra answers you.</p>
      </PopoverContent>
    </Popover>
  );
}
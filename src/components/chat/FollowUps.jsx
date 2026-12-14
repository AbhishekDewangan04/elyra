import { CornerDownRight } from "lucide-react";

export default function FollowUps({ items, onPick }) {
  if (!items?.length) return null;
  return (
    <div className="flex flex-wrap gap-2" aria-label="Suggested follow-ups">
      {items.slice(0, 3).map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onPick(item)}
          className="press inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-left text-[12px] text-ink-soft transition hover:border-brand-1/40 hover:text-ink"
        >
          <CornerDownRight className="h-3 w-3 shrink-0 text-brand-1" strokeWidth={1.9} aria-hidden="true" />
          {item}
        </button>
      ))}
    </div>
  );
}
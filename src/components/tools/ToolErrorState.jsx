import { RotateCcw } from "lucide-react";

export default function ToolErrorState({ message = "Couldn't display this result. Please try again.", onRetry }) {
  return (
    <div className="panel flex flex-wrap items-center justify-between gap-3 p-5" role="alert">
      <p className="text-[13px] text-danger">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-[12px] font-medium text-ink-soft transition hover:text-ink"
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
          Retry
        </button>
      )}
    </div>
  );
}

import { AlertTriangle, Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export function LoadingBlock({ rows = 3, className }) {
  return (
    <div className={cn("space-y-3", className)} role="status" aria-live="polite">
      <span className="sr-only">Loading</span>
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="flex items-start gap-3">
          <div className="h-7 w-7 shrink-0 animate-pulse rounded-lg bg-surface-2" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-2/3 animate-pulse rounded-full bg-surface-2" />
            <div className="h-3 w-1/2 animate-pulse rounded-full bg-surface-2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyBlock({ icon: Icon = Inbox, title, body, action }) {
  return (
    <div className="panel flex flex-col items-center gap-2 px-6 py-12 text-center">
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-lavender text-brandink">
        <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <p className="font-heading text-[15px] font-semibold text-ink">{title}</p>
      {body && <p className="max-w-sm text-[12.5px] leading-relaxed text-ink-soft">{body}</p>}
      {action}
    </div>
  );
}

export function ErrorBlock({ title = "Something went wrong", body, onRetry }) {
  return (
    <div className="panel flex flex-col items-center gap-2 px-6 py-10 text-center" role="alert">
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-danger/10 text-danger">
        <AlertTriangle className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <p className="font-heading text-[15px] font-semibold text-ink">{title}</p>
      <p className="max-w-sm text-[12.5px] leading-relaxed text-ink-soft">{body}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="press mt-1 inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-[12.5px] font-semibold text-ink transition hover:border-brand-1/40"
        >
          Retry
        </button>
      )}
    </div>
  );
}
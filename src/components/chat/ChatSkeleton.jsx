export default function ChatSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-6" role="status" aria-live="polite">
      <span className="sr-only">Loading conversation</span>
      <div className="flex justify-end">
        <div className="h-10 w-2/3 animate-pulse rounded-2xl rounded-br-md bg-surface-2" />
      </div>
      {[0, 1].map((index) => (
        <div key={index} className="flex items-start gap-3">
          <div className="h-7 w-7 shrink-0 animate-pulse rounded-lg bg-surface-2" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-4/5 animate-pulse rounded-full bg-surface-2" />
            <div className="h-3 w-3/5 animate-pulse rounded-full bg-surface-2" />
            <div className="h-3 w-2/5 animate-pulse rounded-full bg-surface-2" />
          </div>
        </div>
      ))}
    </div>
  );
}
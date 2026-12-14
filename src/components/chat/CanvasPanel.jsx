import { Copy, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export default function CanvasPanel({ canvas, onClose }) {
  const [index, setIndex] = useState(canvas.versions.length - 1);
  const version = canvas.versions[index];

  return (
    <div className="flex h-full w-full flex-col border-l border-line bg-surface">
      <div className="flex h-14 items-center gap-2 border-b border-line px-4">
        <span className="mono-label text-brandink">Canvas</span>
        <span className="truncate text-[12.5px] text-ink-soft">{canvas.title}</span>
        <button
          type="button"
          onClick={() => navigator.clipboard.writeText(version.content)}
          aria-label="Copy canvas"
          className="ml-auto text-ink-muted transition hover:text-ink"
        >
          <Copy className="h-4 w-4" strokeWidth={1.75} />
        </button>
        <button type="button" onClick={onClose} aria-label="Close canvas" className="text-ink-muted transition hover:text-ink">
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>

      <div className="flex gap-1.5 overflow-x-auto border-b border-line px-3 py-2">
        {canvas.versions.map((item, i) => (
          <button
            key={item.label + i}
            type="button"
            onClick={() => setIndex(i)}
            className={cn(
              "shrink-0 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition",
              i === index ? "border-brand-1/40 bg-lavender text-brandink" : "border-line text-ink-muted hover:text-ink",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <pre className="flex-1 overflow-auto whitespace-pre-wrap p-4 font-mono text-[12.5px] leading-relaxed text-ink-soft">
        {version.content}
      </pre>
    </div>
  );
}
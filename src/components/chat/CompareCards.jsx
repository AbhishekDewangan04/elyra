import { Check } from "lucide-react";
import ReactMarkdown from "react-markdown";

export default function CompareCards({ variants, onKeep, keeping }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {variants.map((variant) => (
        <div key={variant.label} className="panel flex flex-col p-4">
          <span className="mono-label text-brandink">{variant.label}</span>
          <div className="chat-md mt-2 flex-1">
            <ReactMarkdown>{variant.text}</ReactMarkdown>
          </div>
          <button
            type="button"
            onClick={() => onKeep(variant)}
            disabled={keeping}
            className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[12.5px] font-semibold text-ink transition hover:border-brand-1/40 hover:bg-lavender hover:text-brandink disabled:opacity-60"
          >
            <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            Keep this one
          </button>
        </div>
      ))}
    </div>
  );
}
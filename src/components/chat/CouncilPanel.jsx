import { X } from "lucide-react";
import ReactMarkdown from "react-markdown";

export default function CouncilPanel({ result, onClose }) {
  if (!result) return null;
  const { columns = [], verdict } = result;

  return (
    <section className="rounded-2xl border border-line bg-surface p-3">
      <div className="flex items-center gap-2">
        <span className="mono-label">Council</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close council"
          className="ml-auto inline-flex h-6 w-6 items-center justify-center rounded-full border border-line text-ink-muted transition hover:text-ink"
        >
          <X className="h-3 w-3" />
        </button>
      </div>

      <div className="mt-2 grid gap-2 md:grid-cols-3">
        {columns.map((column) => (
          <div key={column.lensId} className="rounded-xl border border-line bg-surface-2/50 p-3">
            <p className="mono-label text-[9.5px] text-brandink">{column.name}</p>
            <div className="chat-md mt-1.5 text-[13px]">
              <ReactMarkdown>{column.text}</ReactMarkdown>
            </div>
          </div>
        ))}
      </div>

      {verdict && (
        <div className="mt-2 rounded-xl border border-brand-1/30 bg-lavender/60 p-3">
          <p className="mono-label text-brandink">Verdict</p>
          <p className="mt-1 text-[13px] leading-relaxed text-ink">{verdict.verdict}</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <div>
              <p className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-success">Agree on</p>
              <ul className="mt-1 space-y-0.5">
                {(verdict.agreement ?? []).map((item, index) => (
                  <li key={index} className="text-[12px] text-ink-soft">
                    · {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-danger">Split on</p>
              <ul className="mt-1 space-y-0.5">
                {(verdict.disagreement ?? []).map((item, index) => (
                  <li key={index} className="text-[12px] text-ink-soft">
                    · {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
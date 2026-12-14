import { ArrowRight, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const STEPS = [
  { title: "Pick a lens", body: "Nine lenses change how Elyra thinks: coder, tutor, editor and more. Switch any time in the composer." },
  { title: "Chat with memory", body: "Elyra saves one durable fact per chat. Review or delete them under Memory." },
  { title: "Bring in a document", body: "Attach a PDF or paste a contract. Tools read it and flag what matters." },
  { title: "Work with tools", body: "Rewriter, study mode, career kit and decision coach live under Tools." },
  { title: "Ask for a recap", body: "End a long chat with Recap to get five lines and next steps, saved as tasks in one click." },
];

export default function GuidedTour({ open, onDone }) {
  const [step, setStep] = useState(0);
  if (!open) return null;
  const last = step === STEPS.length - 1;
  const current = STEPS[step];

  return (
    <div className="fixed bottom-5 left-5 z-50 w-[min(360px,calc(100vw-2.5rem))]" role="dialog" aria-label="Guided tour">
      <div className="panel glow-frame p-4">
        <div className="flex items-center gap-2">
          <p className="mono-label">Tour · {step + 1} of {STEPS.length}</p>
          <button
            type="button"
            onClick={onDone}
            aria-label="Skip tour"
            className="ml-auto text-ink-muted transition hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2 font-heading text-[15px] font-semibold text-ink">{current.title}</p>
        <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">{current.body}</p>
        <div className="mt-3 flex items-center gap-1.5">
          {STEPS.map((_, index) => (
            <span
              key={index}
              className={cn("h-1 rounded-full transition-all", index === step ? "w-4 bg-brand-1" : "w-1.5 bg-line")}
            />
          ))}
          <button
            type="button"
            onClick={onDone}
            className="ml-auto text-[12px] font-medium text-ink-muted transition hover:text-ink"
          >
            Skip
          </button>
          <button
            type="button"
            onClick={() => (last ? onDone() : setStep((value) => value + 1))}
            className="btn-gradient press inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[12px] font-semibold"
          >
            {last ? "Finish" : "Next"}
            {!last && <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </div>
  );
}
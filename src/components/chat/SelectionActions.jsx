import { Languages, ListChecks, Scissors, Wand2 } from "lucide-react";
import { useEffect, useState } from "react";

const ACTIONS = [
  { id: "explain", label: "Explain", icon: Wand2, build: (text) => `Explain this in plain language:\n\n"${text}"` },
  { id: "shorten", label: "Shorten", icon: Scissors, build: (text) => `Shorten this without losing the point:\n\n"${text}"` },
  { id: "translate", label: "Translate", icon: Languages, build: (text) => `Translate this to Hindi:\n\n"${text}"` },
  { id: "tasks", label: "Action items", icon: ListChecks, build: (text) => `Turn this into action items:\n\n"${text}"` },
];

export default function SelectionActions({ onAction }) {
  const [selection, setSelection] = useState(null);

  useEffect(() => {
    function onUp() {
      const active = window.getSelection();
      const text = active?.toString().trim();
      if (!text || text.length < 4) {
        setSelection(null);
        return;
      }
      const rect = active.getRangeAt(0).getBoundingClientRect();
      const left = Math.min(Math.max(rect.left + rect.width / 2, 130), window.innerWidth - 130);
      setSelection({ text, top: Math.max(rect.top - 44, 8), left });
    }
    document.addEventListener("mouseup", onUp);
    return () => document.removeEventListener("mouseup", onUp);
  }, []);

  if (!selection) return null;

  return (
    <div
      style={{ top: selection.top, left: selection.left, transform: "translateX(-50%)" }}
      className="fixed z-40 flex items-center gap-0.5 rounded-full border border-line bg-surface px-1.5 py-1 shadow-[0_10px_30px_rgba(60,40,160,0.16)]"
    >
      {ACTIONS.map((action) => (
        <button
          key={action.id}
          type="button"
          onClick={() => {
            onAction(action.build(selection.text));
            setSelection(null);
            window.getSelection()?.removeAllRanges();
          }}
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] text-ink-soft transition hover:bg-lavender hover:text-brandink"
        >
          <action.icon className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
          {action.label}
        </button>
      ))}
    </div>
  );
}
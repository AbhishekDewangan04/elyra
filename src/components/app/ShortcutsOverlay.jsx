import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

const GROUPS = [
  {
    title: "Navigate",
    items: [
      { keys: ["⌘", "K"], label: "Open the command palette" },
      { keys: ["?"], label: "Show this list" },
      { keys: ["Esc"], label: "Close a dialog or panel" },
    ],
  },
  {
    title: "Chat",
    items: [
      { keys: ["Enter"], label: "Send your message" },
      { keys: ["Shift", "Enter"], label: "Start a new line" },
      { keys: ["/"], label: "Open slash commands" },
    ],
  },
];

export default function ShortcutsOverlay({ open, onOpenChange }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl border-line bg-surface">
        <DialogTitle className="font-heading text-[16px] font-semibold text-ink">Keyboard shortcuts</DialogTitle>
        <DialogDescription className="text-[12.5px] text-ink-muted">
          Everything you need, without reaching for the mouse.
        </DialogDescription>
        <div className="mt-2 space-y-5">
          {GROUPS.map((group) => (
            <div key={group.title}>
              <p className="mono-label">{group.title}</p>
              <ul className="mt-2 space-y-1.5">
                {group.items.map((item) => (
                  <li key={item.label} className="flex items-center justify-between gap-3 text-[13px] text-ink-soft">
                    <span>{item.label}</span>
                    <span className="flex shrink-0 gap-1">
                      {item.keys.map((key) => (
                        <kbd
                          key={key}
                          className="rounded-md border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[10.5px] text-ink"
                        >
                          {key}
                        </kbd>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
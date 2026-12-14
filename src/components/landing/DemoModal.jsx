import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { BrandMark } from "@/components/site/ui";

const LINES = [
  { role: "user", text: "Should I take the freelance retainer or the full-time offer?", delay: "0.6s" },
  {
    role: "assistant",
    text: "Retainer gives freedom and cash flow now. Full-time gives stability and a team. Let's weigh both against your 12-month goal.",
    delay: "3s",
  },
  { role: "user", text: "I want to save for a house in two years.", delay: "6.4s" },
  {
    role: "assistant",
    text: "Then the retainer wins if you keep three clients. I'd ask for a six-month term and raise your rate 15%.",
    delay: "9s",
  },
];

export default function DemoModal({ trigger }) {
  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-md overflow-hidden rounded-2xl border-line bg-surface p-0">
        <div className="relative">
          <div className="flex items-center gap-2 border-b border-line px-4 py-3">
            <BrandMark className="h-7 w-7" iconClass="h-3.5 w-3.5" />
            <span className="font-heading text-[13px] font-semibold text-ink">Elyra · General lens</span>
            <DialogTitle className="sr-only">Elyra demo</DialogTitle>
            <DialogDescription className="sr-only">A looping preview of a conversation with Elyra.</DialogDescription>
          </div>

          <div className="h-[300px] space-y-3 overflow-hidden px-4 py-4">
            {LINES.map((line, index) => (
              <div
                key={index}
                className={`animate-demo flex ${line.role === "user" ? "justify-end" : "items-start gap-2"}`}
                style={{ animationDelay: line.delay }}
              >
                {line.role === "assistant" && (
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-brand-1 via-brand-2 to-brand-3 text-[10px] font-bold text-white">
                    E
                  </span>
                )}
                <p
                  className={
                    line.role === "user"
                      ? "max-w-[80%] rounded-2xl rounded-br-md bg-lavender px-3 py-2 text-[12.5px] leading-relaxed text-brandink"
                      : "max-w-[85%] rounded-2xl rounded-bl-md bg-surface-2 px-3 py-2 text-[12.5px] leading-relaxed text-ink"
                  }
                >
                  {line.text}
                </p>
              </div>
            ))}
          </div>

          <div className="border-t border-line px-4 py-3">
            <div className="flex items-center gap-2 rounded-full border border-line px-3 py-2">
              <span className="text-[12px] text-ink-muted">Ask anything…</span>
              <span className="ml-auto inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-brand-1 via-brand-2 to-brand-3 text-[10px] text-white">
                ↑
              </span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
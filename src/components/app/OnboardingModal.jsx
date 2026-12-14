import { updateProfile } from "firebase/auth";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/AuthContext";
import { auth } from "@/lib/firebase";
import { LENSES } from "@/lib/lenses";
import { useSettings } from "@/lib/settings-context";
import { cn } from "@/lib/utils";

const LANGUAGES = ["English", "Hindi", "Hinglish"];

export default function OnboardingModal({ open }) {
  const { user } = useAuth();
  const { update } = useSettings();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(user?.full_name ?? "");
  const [language, setLanguage] = useState("English");
  const [lenses, setLenses] = useState(["general"]);
  const [busy, setBusy] = useState(false);

  function toggleLens(id) {
    setLenses((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id].slice(0, 4)));
  }

  async function finish() {
    setBusy(true);
    try {
      if (name.trim() && name.trim() !== user?.full_name && auth.currentUser) {
        await updateProfile(auth.currentUser, { displayName: name.trim() });
      }
      await update({ onboarded: true, language, favourite_lenses: lenses });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="max-w-md rounded-2xl border-line bg-surface p-6 [&>button]:hidden">
        <DialogTitle className="font-heading text-[19px] font-bold tracking-[-0.03em] text-ink">
          Let's set Elyra up
        </DialogTitle>
        <p className="mono-label mt-1">Step {step + 1} of 3</p>

        {step === 0 && (
          <div className="mt-5 space-y-3">
            <label htmlFor="onboarding-name" className="text-[13px] font-medium text-ink">
              What should I call you?
            </label>
            <Input
              id="onboarding-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
              className="h-11"
              autoFocus
            />
          </div>
        )}

        {step === 1 && (
          <div className="mt-5 space-y-2">
            <p className="text-[13px] font-medium text-ink">Which language should I reply in?</p>
            <div className="grid gap-1.5">
              {LANGUAGES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setLanguage(item)}
                  className={cn(
                    "flex items-center justify-between rounded-xl border px-3 py-2 text-[13px] transition",
                    language === item
                      ? "border-brand-1/40 bg-lavender font-medium text-brandink"
                      : "border-line text-ink-soft hover:bg-surface-2",
                  )}
                >
                  {item}
                  {language === item && <Check className="h-3.5 w-3.5" strokeWidth={2.4} />}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="mt-5 space-y-2">
            <p className="text-[13px] font-medium text-ink">Pick up to four lenses you'll use most</p>
            <div className="flex flex-wrap gap-1.5">
              {LENSES.map((lens) => (
                <button
                  key={lens.id}
                  type="button"
                  onClick={() => toggleLens(lens.id)}
                  aria-pressed={lenses.includes(lens.id)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[12px] transition",
                    lenses.includes(lens.id)
                      ? "border-brand-1/40 bg-lavender font-medium text-brandink"
                      : "border-line text-ink-soft hover:bg-surface-2",
                  )}
                >
                  {lens.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center gap-2">
          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep((value) => value - 1)}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[12.5px] text-ink-soft transition hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              Back
            </button>
          )}
          {step < 2 ? (
            <button
              type="button"
              onClick={() => setStep((value) => value + 1)}
              className="btn-gradient ml-auto inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-semibold"
            >
              Next
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          ) : (
            <button
              type="button"
              onClick={finish}
              disabled={busy}
              className="btn-gradient ml-auto inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-semibold disabled:opacity-60"
            >
              {busy ? "Saving…" : "Start chatting"}
            </button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
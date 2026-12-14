import { useServerFn } from "@tanstack/react-start";
import { Loader2, Wand2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useSettings } from "@/lib/settings-context";
import { learnStyle } from "@/lib/server-fns";

export default function StyleProfileCard() {
  const { settings, update } = useSettings();
  const learn = useServerFn(learnStyle);
  const [profile, setProfile] = useState("");
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState("");

  useEffect(() => {
    setProfile(settings?.style_profile ?? "");
  }, [settings?.style_profile]);

  async function build() {
    setBusy(true);
    setHint("");
    try {
      const res = await learn();
      if (!res.ready) {
        setHint(`${20 - res.count} more messages and I can learn your style.`);
        return;
      }
      setProfile(res.profile);
      toast("Style profile built");
    } catch {
      setHint("Couldn't build that yet. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    await update({ style_profile: profile.trim() });
    toast("Style profile saved");
  }

  return (
    <div>
      <textarea
        value={profile}
        onChange={(event) => setProfile(event.target.value)}
        rows={4}
        placeholder="How you write: short sentences, warm but direct, no emoji…"
        aria-label="Style profile"
        className="w-full resize-none rounded-xl border border-line bg-surface-2/50 px-3 py-2.5 text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-1/25"
      />
      {hint && <p className="mt-1.5 text-[12px] text-ink-muted">{hint}</p>}
      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={build}
          disabled={busy}
          className="press inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-[12.5px] font-medium text-ink-soft transition hover:text-ink disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" strokeWidth={1.75} />}
          Build from my chats
        </button>
        <button
          type="button"
          onClick={save}
          className="btn-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[12.5px] font-semibold"
        >
          Save profile
        </button>
      </div>
    </div>
  );
}
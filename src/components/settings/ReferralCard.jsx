import { Link } from "@tanstack/react-router";
import { Check, Copy, Gift } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useSettings } from "@/lib/settings-context";

export default function ReferralCard() {
  const { user } = useAuth();
  const { settings } = useSettings();
  const [copied, setCopied] = useState(false);

  const code = (user?.id ?? "").replace(/[^a-z0-9]/gi, "").slice(-6).toUpperCase() || "ELYRA1";
  const link = `https://elyra.app/r/${code}`;
  const invited = settings?.referral_count ?? 0;

  async function copy() {
    await navigator.clipboard.writeText(link).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="font-mono text-[12px] tracking-[0.08em] text-ink">{code}</span>
        {invited >= 3 && (
          <span className="rounded-full bg-lavender px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-brandink">
            Pro trial
          </span>
        )}
        <button
          type="button"
          onClick={copy}
          className="press ml-auto inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[11.5px] font-medium text-ink-soft hover:text-ink"
        >
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>
      <p className="mt-1.5 text-[12px] text-ink-muted">{invited} joined so far.</p>
      <Link to="/showcase" className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-medium text-brandink hover:underline">
        <Gift className="h-3.5 w-3.5" strokeWidth={1.75} />
        See the public showcase
      </Link>
    </div>
  );
}
import { Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";

export default function UpgradeCard({ limit = 30 }) {
  return (
    <div className="mb-2 flex flex-col gap-2 rounded-xl border border-brand-1/30 bg-lavender/70 p-3 sm:flex-row sm:items-center">
      <span className="inline-flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-brandink" strokeWidth={1.75} aria-hidden="true" />
        <span className="font-heading text-[13px] font-semibold text-ink">
          You've used all {limit} free messages today
        </span>
      </span>
      <span className="text-[12.5px] text-ink-soft sm:ml-auto">Pro gives you unlimited chats and every lens.</span>
      <Link
        to="/pricing"
        className="btn-gradient inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold"
      >
        Upgrade
        <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
      </Link>
    </div>
  );
}
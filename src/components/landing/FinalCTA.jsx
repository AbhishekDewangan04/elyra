import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/site/Reveal";

export default function FinalCTA() {
  return (
    <section className="mx-auto mt-24 max-w-shell px-5 sm:px-6">
      <Reveal>
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-brand-1 via-brand-2 to-brand-3 px-6 py-16 text-center sm:px-12">
          <div aria-hidden="true" className="absolute inset-0 bg-ink/30" />
          <div aria-hidden="true" className="grain absolute inset-0 opacity-10" />
          <div className="relative">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/75">Start in seconds</p>
            <h2 className="mx-auto mt-4 max-w-xl font-heading text-[30px] font-bold leading-[1.1] tracking-[-0.035em] text-white sm:text-[44px]">
              Your next draft is already half written.
            </h2>
            <p className="mx-auto mt-4 max-w-md text-[14.5px] leading-relaxed text-white/85">
              Open Elyra and ask the thing you've been putting off.
            </p>
            <Link
              to="/app"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-white/90"
            >
              Open Elyra
              <ArrowRight className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
            </Link>
            <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.14em] text-white/70">Free to start · No card</p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
import { Link } from "@tanstack/react-router";
import { ArrowRight, Play, ShieldCheck } from "lucide-react";
import DemoModal from "@/components/landing/DemoModal";
import Reveal from "@/components/site/Reveal";
import WorkspaceMockup from "@/components/landing/WorkspaceMockup";

function WireSphere() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 400"
      className="h-[420px] w-[420px] animate-float opacity-[0.35] dark:opacity-25 sm:h-[560px] sm:w-[560px]"
      fill="none"
    >
      <g stroke="url(#wire)" strokeWidth="0.8">
        <circle cx="200" cy="200" r="120" />
        <circle cx="200" cy="200" r="150" />
        <circle cx="200" cy="200" r="180" />
        <ellipse cx="200" cy="200" rx="180" ry="70" />
        <ellipse cx="200" cy="200" rx="180" ry="120" />
        <ellipse cx="200" cy="200" rx="70" ry="180" />
        <ellipse cx="200" cy="200" rx="120" ry="180" />
      </g>
      <defs>
        <linearGradient id="wire" x1="20" y1="20" x2="380" y2="380" gradientUnits="userSpaceOnUse">
          <stop stopColor="hsl(252 100% 65%)" />
          <stop offset="0.5" stopColor="hsl(297 54% 51%)" />
          <stop offset="1" stopColor="hsl(338 100% 65%)" />
        </linearGradient>
      </defs>
      <circle cx="80" cy="200" r="3" fill="hsl(252 100% 65%)" />
      <circle cx="318" cy="140" r="2.5" fill="hsl(338 100% 65%)" />
      <circle cx="240" cy="352" r="2.5" fill="hsl(160 77% 37%)" />
      <circle cx="152" cy="60" r="2" fill="hsl(297 54% 51%)" />
    </svg>
  );
}

export default function Hero() {
  return (
    <section className="relative px-5 pt-14 sm:px-6 sm:pt-20 lg:pt-24">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-24 flex justify-center">
        <div className="translate-x-[22%]">
          <WireSphere />
        </div>
      </div>

      <div className="relative mx-auto max-w-3xl text-center">
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 py-1.5 backdrop-blur">
            <ShieldCheck className="h-3.5 w-3.5 text-brand-1" strokeWidth={1.75} aria-hidden="true" />
            <span className="mono-label text-ink-soft">Personal AI assistant</span>
          </span>
        </Reveal>

        <Reveal delay={60}>
          <h1 className="mt-7 text-[40px] font-bold leading-[1.06] tracking-[-0.035em] text-ink sm:text-6xl sm:leading-[1.03] lg:text-[72px]">
            Think faster, with an
            <br className="hidden sm:block" /> AI that <span className="text-gradient">gets you.</span>
          </h1>
        </Reveal>

        <Reveal delay={120}>
          <p className="mx-auto mt-6 max-w-[36rem] text-[15px] leading-relaxed text-ink-soft sm:text-[17px]">
            Elyra remembers what matters, explains in plain language, and helps you finish real work, from contracts to
            code.
          </p>
        </Reveal>

        <Reveal delay={180}>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/app"
              className="btn-gradient inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold sm:w-auto"
            >
              Open Elyra
              <ArrowRight className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
            </Link>
            <DemoModal
              trigger={
                <button
                  type="button"
                  className="press inline-flex w-full items-center justify-center gap-2 rounded-full border border-line bg-surface px-6 py-3 text-sm font-semibold text-ink transition hover:border-brand-1/40 hover:bg-surface-2 sm:w-auto"
                >
                  <Play className="h-3.5 w-3.5 fill-current" strokeWidth={1.75} aria-hidden="true" />
                  Watch demo
                </button>
              }
            />
          </div>
          <p className="mono-label mt-6">Fast replies · Memory · No setup</p>
        </Reveal>
      </div>

      <Reveal delay={240} className="relative">
        <WorkspaceMockup />
      </Reveal>
    </section>
  );
}
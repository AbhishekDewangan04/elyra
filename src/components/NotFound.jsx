import { Link } from "@tanstack/react-router";
import { ArrowLeft, Compass } from "lucide-react";
import { Backdrop, BrandMark } from "@/components/site/ui";

export function NotFound({ children }) {
  return (
    <div className="relative flex min-h-[80vh] items-center justify-center overflow-hidden px-5 py-16">
      <Backdrop />
      <div className="relative mx-auto max-w-md text-center">
        <div className="flex justify-center">
          <BrandMark className="h-11 w-11" iconClass="h-5 w-5" />
        </div>
        <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted">Error 404</p>
        <h1 className="mt-3 font-heading text-[34px] font-bold leading-tight tracking-[-0.035em] text-ink sm:text-[42px]">
          This page took a <span className="text-gradient">wrong turn.</span>
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">
          {children ?? "The link may be old, or the page moved. Everything else is right where you left it."}
        </p>
        <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="press inline-flex items-center justify-center gap-1.5 rounded-full border border-line bg-surface px-5 py-2.5 text-[13px] font-semibold text-ink transition hover:border-brand-1/40"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
            Go back
          </button>
          <Link
            to="/app"
            className="btn-gradient press inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-[13px] font-semibold"
          >
            <Compass className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
            Open Elyra
          </Link>
        </div>
      </div>
    </div>
  );
}
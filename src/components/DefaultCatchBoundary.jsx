import { db } from "@/lib/db";
import { Link, useRouter } from "@tanstack/react-router";
import { Home, RotateCcw } from "lucide-react";
import { useEffect } from "react";
import { BrandMark } from "@/components/site/ui";

export function DefaultCatchBoundary({ error }) {
  const router = useRouter();

  useEffect(() => {
    db.ErrorLog.create({
      message: String(error?.message ?? "Unknown error").slice(0, 300),
      where: window.location.pathname,
    }).catch(() => {});
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-5 py-16">
      <div className="mx-auto max-w-md text-center" role="alert">
        <div className="flex justify-center">
          <BrandMark className="h-11 w-11" iconClass="h-5 w-5" />
        </div>
        <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted">Something broke</p>
        <h1 className="mt-3 font-heading text-[30px] font-bold leading-tight tracking-[-0.035em] text-ink sm:text-[36px]">
          That didn't <span className="text-gradient">go to plan.</span>
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">
          {error?.message?.slice(0, 160) || "An unexpected error interrupted the page."} Nothing you saved was lost.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => router.invalidate()}
            className="btn-gradient press inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-[13px] font-semibold"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            Try again
          </button>
          <Link
            to="/"
            className="press inline-flex items-center justify-center gap-1.5 rounded-full border border-line bg-surface px-5 py-2.5 text-[13px] font-semibold text-ink transition hover:border-brand-1/40"
          >
            <Home className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
import { Link } from "@tanstack/react-router";
import { ArrowRight, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

export function BrandMark({ className, iconClass = "h-4 w-4" }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex items-center justify-center rounded-[10px] bg-gradient-to-br from-brand-1 via-brand-2 to-brand-3 text-white shadow-[0_6px_16px_rgba(109,74,255,0.32)]",
        "h-8 w-8",
        className,
      )}
    >
      <Zap className={iconClass} strokeWidth={2} fill="currentColor" />
    </span>
  );
}

export function Logo({ to = "/", label = "Elyra" }) {
  return (
    <Link to={to} className="group inline-flex items-center gap-2.5" aria-label={`${label} home`}>
      <BrandMark />
      <span className="font-heading text-[17px] font-bold tracking-[-0.03em] text-ink">{label}</span>
    </Link>
  );
}

export function MonoLabel({ children, className }) {
  return <span className={cn("mono-label", className)}>{children}</span>;
}

const TONES = {
  success: "bg-success",
  brand: "bg-brand-1",
  danger: "bg-danger",
  warning: "bg-warning",
  info: "bg-info",
};

export function StatusChip({ children, tone = "success", className }) {
  const dot = TONES[tone] ?? TONES.success;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft backdrop-blur",
        className,
      )}
    >
      <span className="relative flex h-1.5 w-1.5">
        <span className={cn("absolute inline-flex h-full w-full animate-ping rounded-full opacity-70", dot)} />
        <span className={cn("relative inline-flex h-1.5 w-1.5 rounded-full", dot)} />
      </span>
      {children}
    </span>
  );
}

export function SectionHeading({ label, title, gradient, subtitle, align = "center", className }) {
  return (
    <div className={cn(align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl", className)}>
      {label && <MonoLabel>{label}</MonoLabel>}
      <h2 className="mt-4 text-[30px] font-bold leading-[1.1] tracking-[-0.035em] text-ink sm:text-[40px]">
        {title} <span className="text-gradient">{gradient}</span>
      </h2>
      {subtitle && <p className="mt-4 text-[15px] leading-relaxed text-ink-soft sm:text-base">{subtitle}</p>}
    </div>
  );
}

export function GradientLink({ to, children, className, showArrow = true }) {
  return (
    <Link
      to={to}
      className={cn(
        "btn-gradient inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold",
        className,
      )}
    >
      {children}
      {showArrow && <ArrowRight className="h-4 w-4" strokeWidth={2} />}
    </Link>
  );
}

export function OutlineLink({ to, children, className }) {
  return (
    <Link
      to={to}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-brand-1/40 hover:bg-surface-2",
        className,
      )}
    >
      {children}
    </Link>
  );
}

export function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 dot-grid opacity-60 [mask-image:radial-gradient(ellipse_at_50%_0%,black,transparent_75%)]" />
      <div className="absolute -left-40 -top-40 h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle_at_center,rgba(109,74,255,0.16),transparent_70%)] dark:bg-[radial-gradient(circle_at_center,rgba(109,74,255,0.32),transparent_70%)]" />
      <div className="absolute -right-32 -top-24 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle_at_center,rgba(255,77,141,0.12),transparent_70%)] dark:bg-[radial-gradient(circle_at_center,rgba(255,77,141,0.22),transparent_70%)]" />
      <div className="absolute -bottom-40 left-1/4 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle_at_center,rgba(45,168,255,0.08),transparent_70%)] dark:bg-[radial-gradient(circle_at_center,rgba(45,168,255,0.14),transparent_70%)]" />
      <div className="grain absolute inset-0 opacity-[0.03] dark:opacity-[0.05]" />
    </div>
  );
}
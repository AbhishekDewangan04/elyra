import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import ThemeToggle from "@/components/site/ThemeToggle";
import { GradientLink, Logo } from "@/components/site/ui";
import { cn } from "@/lib/utils";

const LINKS = [
  { label: "Overview", to: "/" },
  { label: "Features", to: "/features" },
  { label: "Lenses", to: "/lenses" },
  { label: "Pricing", to: "/pricing" },
];

export default function Nav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-colors duration-300",
        scrolled || open
          ? "border-line bg-background/75 backdrop-blur-xl"
          : "border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-shell items-center justify-between gap-4 px-5 sm:px-6">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {LINKS.map((link) => {
            const active = pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={cn(
                  "rounded-full px-3.5 py-2 text-[13.5px] font-medium transition",
                  active ? "bg-lavender text-brandink" : "text-ink-soft hover:text-ink",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            to="/login"
            className="hidden rounded-full px-3 py-2 text-[13.5px] font-medium text-ink-soft transition hover:text-ink sm:inline-flex"
          >
            Sign in
          </Link>
          <GradientLink to="/app" className="hidden px-4 py-2 text-[13.5px] sm:inline-flex" showArrow={false}>
            Open Elyra
          </GradientLink>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-ink md:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-line bg-background/95 backdrop-blur-xl md:hidden">
          <div className="mx-auto flex max-w-shell flex-col gap-1 px-5 py-4">
            {LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={cn(
                  "rounded-xl px-3 py-2.5 text-sm font-medium",
                  pathname === link.to ? "bg-lavender text-brandink" : "text-ink-soft",
                )}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3 flex items-center gap-2">
              <Link
                to="/login"
                className="flex-1 rounded-full border border-line px-4 py-2.5 text-center text-sm font-medium text-ink"
              >
                Sign in
              </Link>
              <GradientLink to="/app" className="flex-1 justify-center py-2.5" showArrow={false}>
                Open Elyra
              </GradientLink>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
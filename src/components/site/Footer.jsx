import { Link } from "@tanstack/react-router";
import { Github, Linkedin, Twitter } from "lucide-react";
import { Logo } from "@/components/site/ui";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Overview", to: "/" },
      { label: "Features", to: "/features" },
      { label: "Lenses", to: "/lenses" },
      { label: "Pricing", to: "/pricing" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Prompt library", to: "/app/prompts" },
      { label: "Tools", to: "/app/tools" },
      { label: "Memory", to: "/app/memory" },
      { label: "Insights", to: "/app/insights" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", to: "/about" },
      { label: "Contact", to: "/about" },
      { label: "Features", to: "/features" },
      { label: "Lenses", to: "/lenses" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", to: "/about" },
      { label: "Terms", to: "/about" },
      { label: "Security", to: "/about" },
      { label: "Data", to: "/about" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative mt-24 border-t border-line bg-surface/60">
      <div className="mx-auto max-w-shell px-5 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div>
            <Logo />
            <p className="mt-4 max-w-[220px] text-sm leading-relaxed text-ink-soft">
              A personal AI assistant that remembers what matters and helps you finish real work.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {[
                { icon: Twitter, href: "https://x.com", label: "X" },
                { icon: Github, href: "https://github.com", label: "GitHub" },
                { icon: Linkedin, href: "https://linkedin.com", label: "LinkedIn" },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={label}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line text-ink-muted transition hover:border-brand-1/40 hover:text-ink"
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                </a>
              ))}
            </div>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="mono-label">{column.title}</p>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={column.title + link.label}>
                    <Link to={link.to} className="text-[13.5px] text-ink-soft transition hover:text-ink">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-line pt-6 sm:flex-row sm:items-center">
          <span className="mono-label flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            Made with Elyra · All systems live
          </span>
          <span className="mono-label">© 2026 Elyra</span>
        </div>
      </div>
    </footer>
  );
}
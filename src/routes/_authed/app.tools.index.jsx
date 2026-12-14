import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Briefcase, FileText, GraduationCap, PenLine, Scale, Wallet } from "lucide-react";
import CapsulePanel from "@/components/tools/CapsulePanel";
import { TOOLS } from "@/lib/tools";

const ICONS = { FileText, PenLine, GraduationCap, Briefcase, Wallet, Scale };

export const Route = createFileRoute("/_authed/app/tools/")({
  head: () => ({
    meta: [
      { title: "Tools · Elyra" },
      { name: "description", content: "Document desk, message rewriter, study mode, career kit and decision coach." },
      { property: "og:title", content: "Tools · Elyra" },
      { property: "og:description", content: "Document desk, message rewriter, study mode, career kit and decision coach." },
      { property: "og:url", content: "/app/tools" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ToolsPage,
});

function ToolsPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <p className="mono-label">Real-world helpers</p>
      <h1 className="mt-2 font-heading text-[28px] font-bold tracking-[-0.035em] text-ink sm:text-[34px]">
        Get things <span className="text-gradient">done.</span>
      </h1>
      <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-ink-soft">
        Each tool opens a focused workspace. Results can be copied, saved to a chat, or exported.
      </p>

      <div className="mt-7 grid gap-3 sm:grid-cols-2">
        {TOOLS.map((tool) => {
          const Icon = ICONS[tool.icon] ?? FileText;
          return (
            <Link
              key={tool.id}
              to="/app/tools/$toolId"
              params={{ toolId: tool.id }}
              className="panel lift group flex flex-col gap-2 p-5"
            >
              <span className="flex items-center gap-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-lavender text-brandink">
                  <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="font-heading text-[14.5px] font-semibold text-ink">{tool.name}</span>
                <ArrowUpRight
                  className="ml-auto h-4 w-4 text-ink-muted opacity-0 transition group-hover:opacity-100"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </span>
              <p className="text-[12.5px] leading-relaxed text-ink-soft">{tool.blurb}</p>
            </Link>
          );
        })}
      </div>

      <CapsulePanel />
    </div>
  );
}
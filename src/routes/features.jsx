import { createFileRoute } from "@tanstack/react-router";
import {
  Brain,
  Download,
  EyeOff,
  GitCompareArrows,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import SiteLayout from "@/components/site/SiteLayout";
import { GradientLink, OutlineLink, SectionHeading } from "@/components/site/ui";

const FEATURES = [
  {
    icon: Sparkles,
    title: "Nine lenses, one assistant",
    text: "Coder, Tutor, Editor, Negotiator, Career coach, Money helper, Legal-lite, Listener and General. Each changes how Elyra thinks, not just how it sounds.",
  },
  {
    icon: Brain,
    title: "Memory that earns its place",
    text: "After a reply, Elyra may keep one durable fact — a goal, a deadline, a preference. You see every fact on the Memory page and can delete any of them.",
  },
  {
    icon: Wrench,
    title: "Tools for real paperwork",
    text: "Read a contract, rewrite a message three ways, turn notes into flashcards, weigh a decision. Results copy out or export as PDF and Word.",
  },
  {
    icon: GitCompareArrows,
    title: "Answers you can check",
    text: "Compare a concise answer against a thorough one, then ask Elyra to list the assumptions it rests on before you act on it.",
  },
  {
    icon: EyeOff,
    title: "Incognito when it matters",
    text: "Switch a chat to incognito and nothing is stored — no messages, no memory, no summary. Close the tab and it is gone.",
  },
  {
    icon: Download,
    title: "Nothing locked in",
    text: "Export any reply, a whole conversation, or your entire history as Markdown. Your words stay yours.",
  },
];

export const Route = createFileRoute("/features")({
  head: () => ({
    meta: [
      { title: "Elyra · Features" },
      {
        property: "og:title",
        content: "Elyra features · Nine lenses, memory and real tools",
      },
      {
        property: "og:description",
        content: "See how lenses, memory, document tools, confidence checks and incognito work together in Elyra.",
      },
      { property: "og:url", content: "/features" },
      { name: "twitter:title", content: "Elyra features · Nine lenses, memory and real tools" },
      {
        name: "description",
        content: "Lenses, memory, document tools, compare mode and incognito chats — what Elyra actually does.",
      },
    ],
  }),
  component: FeaturesPage,
});

function FeaturesPage() {
  return (
    <SiteLayout>
      <section className="px-5 pt-14 sm:px-6 sm:pt-20">
        <div className="mx-auto max-w-shell">
          <SectionHeading
            align="left"
            label="What it does"
            title="Built for the work"
            gradient="between questions."
            subtitle="Elyra is one assistant with a small set of serious tools. Nothing is hidden behind a menu you have to learn."
          />
          <div className="mt-8 flex flex-wrap gap-2">
            <GradientLink to="/app">Open Elyra</GradientLink>
            <OutlineLink to="/pricing">See pricing</OutlineLink>
          </div>
        </div>
      </section>

      <section className="px-5 py-14 sm:px-6">
        <div className="mx-auto grid max-w-shell gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <article key={title} className="panel lift p-5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-lavender text-brandink">
                <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h3 className="mt-3 font-heading text-[15px] font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="px-5 pb-16 sm:px-6">
        <div className="mx-auto max-w-shell">
          <div className="panel glow-frame overflow-hidden p-6 sm:p-8">
            <div className="grid gap-8 md:grid-cols-[1.1fr_1fr] md:items-center">
              <div>
                <p className="mono-label">A session, start to finish</p>
                <h2 className="mt-3 font-heading text-[24px] font-bold leading-tight tracking-[-0.03em] text-ink sm:text-[30px]">
                  Ask, check, then <span className="text-gradient">finish.</span>
                </h2>
                <p className="mt-3 text-[13.5px] leading-relaxed text-ink-soft">
                  Elyra keeps the thread of your work: the conversation, the facts that matter, and the documents you
                  hand it.
                </p>
              </div>
              <ol className="space-y-3">
                {[
                  { step: "01", title: "Pick a lens", text: "The tone and depth change before you type." },
                  { step: "02", title: "Work the answer", text: "Compare, verify, branch into a new thread." },
                  { step: "03", title: "Keep what matters", text: "Save to a project, export, or let memory hold it." },
                ].map((item) => (
                  <li key={item.step} className="flex gap-3 rounded-xl border border-line bg-surface-2/60 p-3">
                    <span className="font-mono text-[11px] text-brandink">{item.step}</span>
                    <span>
                      <span className="block text-[13px] font-semibold text-ink">{item.title}</span>
                      <span className="block text-[12.5px] text-ink-soft">{item.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 pb-4 sm:px-6">
        <div className="mx-auto max-w-shell">
          <div className="panel flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-success" strokeWidth={1.75} aria-hidden="true" />
              <p className="max-w-lg text-[13.5px] leading-relaxed text-ink-soft">
                Private by default: your chats and documents belong to your account, and incognito leaves nothing behind.
              </p>
            </div>
            <GradientLink to="/register" showArrow={false}>
              Create an account
            </GradientLink>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
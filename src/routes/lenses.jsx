import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import SiteLayout from "@/components/site/SiteLayout";
import { GradientLink, OutlineLink, SectionHeading } from "@/components/site/ui";
import { LENSES } from "@/lib/lenses";

export const Route = createFileRoute("/lenses")({
  head: () => ({
    meta: [
      { title: "Elyra · Lenses" },
      { property: "og:title", content: "Elyra lenses · One assistant, nine ways to think" },
      {
        property: "og:description",
        content: "Coder, tutor, editor, negotiator, career coach, money helper and more. Pick the lens that fits the work.",
      },
      { property: "og:url", content: "/lenses" },
      { name: "twitter:title", content: "Elyra lenses · One assistant, nine ways to think" },
      {
        name: "description",
        content: "Nine ways Elyra can think: General, Coder, Tutor, Editor, Negotiator, Career coach, Money helper, Legal-lite and Listener.",
      },
    ],
  }),
  component: LensesPage,
});

function LensesPage() {
  return (
    <SiteLayout>
      <section className="px-5 pt-14 sm:px-6 sm:pt-20">
        <div className="mx-auto max-w-shell">
          <SectionHeading
            align="left"
            label="Nine minds"
            title="Same assistant,"
            gradient="different depth."
            subtitle="A lens changes the reasoning, the structure and the length of the answer. Switch mid-conversation whenever the work changes."
          />
          <div className="mt-8 flex flex-wrap gap-2">
            <GradientLink to="/app">Try a lens</GradientLink>
            <OutlineLink to="/features">See all features</OutlineLink>
          </div>
        </div>
      </section>

      <section className="px-5 py-14 sm:px-6">
        <div className="mx-auto grid max-w-shell gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {LENSES.map((lens, index) => (
            <Link
              key={lens.id}
              to="/app"
              search={{ lens: lens.id }}
              className="panel lift group flex flex-col p-5"
            >
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <ArrowUpRight
                  className="ml-auto h-4 w-4 text-ink-muted opacity-0 transition group-hover:opacity-100"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-2 font-heading text-[16px] font-semibold text-ink">{lens.name}</h3>
              <p className="mt-1.5 flex-1 text-[12.5px] leading-relaxed text-ink-soft">{lens.blurb}</p>
              <p className="mt-3 rounded-xl bg-surface-2/70 px-3 py-2 font-mono text-[11px] leading-relaxed text-ink-muted">
                “{lens.sample}”
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="px-5 pb-16 sm:px-6">
        <div className="mx-auto max-w-shell">
          <div className="panel p-6 sm:p-8">
            <p className="mono-label">Choosing well</p>
            <div className="mt-3 grid gap-6 md:grid-cols-3">
              {[
                {
                  title: "Start with General",
                  text: "If you are unsure, General handles most questions without adding structure you did not ask for.",
                },
                {
                  title: "Match the artefact",
                  text: "Writing a message? Editor. Reading a contract? Legal-lite. Numbers? Money helper.",
                },
                {
                  title: "Switch, don't restart",
                  text: "Change lens in the composer. The conversation and its memory stay exactly where they were.",
                },
              ].map((item) => (
                <div key={item.title}>
                  <h3 className="font-heading text-[14px] font-semibold text-ink">{item.title}</h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-soft">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
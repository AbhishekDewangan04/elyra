import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/site/Reveal";
import { SectionHeading } from "@/components/site/ui";
import { LENSES } from "@/lib/lenses";

export default function LensesPreview() {
  return (
    <section className="mx-auto mt-24 max-w-shell px-5 sm:px-6">
      <SectionHeading
        label="Nine minds, one assistant"
        title="Switch the lens,"
        gradient="not the app."
        subtitle="Each lens is a saved way of thinking. Pick one and the tone, depth and structure change with it."
      />

      <Reveal delay={80}>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2.5">
          {LENSES.filter((lens) => lens.id !== "general").map((lens) => (
            <Link
              key={lens.id}
              to="/app"
              search={{ lens: lens.id }}
              className="rounded-full border border-line bg-surface px-4 py-2 text-[13px] font-medium text-ink-soft transition hover:-translate-y-0.5 hover:border-brand-1/40 hover:text-ink"
            >
              {lens.name}
            </Link>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Link
            to="/lenses"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-brandink transition hover:gap-2.5"
          >
            See all lenses
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
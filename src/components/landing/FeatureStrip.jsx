import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Brain, Columns2, FileText, Lock, Mic, Sparkles } from "lucide-react";
import Reveal from "@/components/site/Reveal";
import { SectionHeading } from "@/components/site/ui";

const FEATURES = [
  { icon: Brain, title: "Memory", copy: "Facts that stick: your goals, your style, your deadlines." },
  { icon: Sparkles, title: "Lenses", copy: "Nine ways of thinking, from coder to career coach." },
  { icon: FileText, title: "Document desk", copy: "Drop a PDF. Get the summary, red flags and key dates." },
  { icon: Columns2, title: "Compare mode", copy: "Two answers side by side. Keep the better one." },
  { icon: Mic, title: "Voice", copy: "Dictate a thought, or have a reply read back to you." },
  { icon: Lock, title: "Privacy vault", copy: "Incognito chats that leave nothing behind." },
];

export default function FeatureStrip() {
  return (
    <section className="mx-auto mt-24 max-w-shell px-5 sm:px-6">
      <SectionHeading
        label="Built for real work"
        title="Small tools that"
        gradient="add up."
        subtitle="Each one is a click away, inside the same conversation."
      />

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature, index) => (
          <Reveal key={feature.title} delay={index * 60}>
            <Link
              to="/features"
              className="panel lift group flex h-full flex-col gap-3 p-6"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-lavender text-brandink">
                <feature.icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div className="flex items-center gap-2">
                <h3 className="font-heading text-[15px] font-semibold text-ink">{feature.title}</h3>
                <ArrowUpRight
                  className="h-3.5 w-3.5 text-ink-muted opacity-0 transition group-hover:opacity-100"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </div>
              <p className="text-[13.5px] leading-relaxed text-ink-soft">{feature.copy}</p>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
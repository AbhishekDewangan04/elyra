import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { useState } from "react";
import SiteLayout from "@/components/site/SiteLayout";
import { GradientLink, OutlineLink, SectionHeading } from "@/components/site/ui";
import { cn } from "@/lib/utils";

const PLANS = [
  {
    id: "free",
    name: "Free",
    monthly: 0,
    tagline: "Enough to feel the difference.",
    features: ["30 messages a day", "3 lenses", "Basic memory", "Document desk (3 files a day)"],
    cta: "Start free",
    to: "/register",
    highlight: false,
  },
  {
    id: "pro",
    name: "Pro",
    monthly: 499,
    tagline: "For everyday work and study.",
    features: [
      "Unlimited chats",
      "All nine lenses",
      "Full memory and insights",
      "Every tool, unlimited files",
      "Compare, verify and branching",
      "Export to PDF, Word, Markdown",
    ],
    cta: "Go Pro",
    to: "/register",
    highlight: true,
  },
  {
    id: "team",
    name: "Team",
    monthly: 1499,
    tagline: "Five seats, shared standards.",
    features: ["Everything in Pro", "5 seats included", "Shared prompt library", "Projects for the team", "Priority support"],
    cta: "Start a team",
    to: "/register",
    highlight: false,
  },
];

const inr = (value) => `₹${String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Elyra · Pricing" },
      { property: "og:title", content: "Elyra pricing · Free, Pro and Team" },
      {
        property: "og:description",
        content: "Start free with 30 messages a day. Pro unlocks every lens, and Team adds five seats.",
      },
      { property: "og:url", content: "/pricing" },
      { name: "twitter:title", content: "Elyra pricing · Free, Pro and Team" },
      {
        name: "description",
        content: "Free, Pro at ₹499 a month, and Team at ₹1,499 a month for five seats. Yearly billing saves 20%.",
      },
    ],
  }),
  component: PricingPage,
});

function PricingPage() {
  const [yearly, setYearly] = useState(false);

  return (
    <SiteLayout>
      <section className="px-5 pt-14 sm:px-6 sm:pt-20">
        <div className="mx-auto max-w-shell">
          <SectionHeading
            label="Pricing"
            title="Simple plans,"
            gradient="no surprises."
            subtitle="Start free. Upgrade when Elyra is already part of your week. Prices in INR, cancel any time."
          />

          <div className="mt-7 flex justify-center">
            <div className="inline-flex rounded-full border border-line bg-surface p-1">
              {[
                { id: false, label: "Monthly" },
                { id: true, label: "Yearly · save 20%" },
              ].map((option) => (
                <button
                  key={String(option.id)}
                  type="button"
                  onClick={() => setYearly(option.id)}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-[12.5px] font-medium transition",
                    yearly === option.id ? "bg-lavender text-brandink" : "text-ink-soft hover:text-ink",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 py-10 sm:px-6">
        <div className="mx-auto grid max-w-shell gap-3 lg:grid-cols-3">
          {PLANS.map((plan) => {
            const price = yearly ? Math.round(plan.monthly * 12 * 0.8) : plan.monthly;
            return (
              <article
                key={plan.id}
                className={cn(
                  "panel flex flex-col p-6",
                  plan.highlight && "glow-frame ring-1 ring-brand-1/20",
                )}
              >
                <div className="flex items-center gap-2">
                  <h2 className="font-heading text-[16px] font-semibold text-ink">{plan.name}</h2>
                  {plan.highlight && (
                    <span className="rounded-full bg-lavender px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-brandink">
                      Most picked
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[12.5px] text-ink-muted">{plan.tagline}</p>

                <div className="mt-5 flex items-end gap-1.5">
                  <span className="font-heading text-[34px] font-bold leading-none tracking-[-0.04em] text-ink">
                    {price === 0 ? "₹0" : inr(price)}
                  </span>
                  <span className="pb-1 text-[12.5px] text-ink-muted">
                    {price === 0 ? "forever" : yearly ? "/ year" : "/ month"}
                  </span>
                </div>
                {yearly && plan.monthly > 0 && (
                  <p className="mt-1 text-[11.5px] text-ink-muted">
                    {inr(Math.round(price / 12))} a month, billed once
                  </p>
                )}

                <ul className="mt-5 flex-1 space-y-2">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-ink-soft">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" strokeWidth={2.4} aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <div className="mt-6">
                  {plan.highlight ? (
                    <GradientLink to={plan.to} className="w-full justify-center" showArrow={false}>
                      {plan.cta}
                    </GradientLink>
                  ) : (
                    <OutlineLink to={plan.to} className="w-full justify-center">
                      {plan.cta}
                    </OutlineLink>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="px-5 pb-16 sm:px-6">
        <div className="mx-auto max-w-shell">
          <div className="panel p-6 sm:p-8">
            <p className="mono-label">Before you choose</p>
            <div className="mt-4 grid gap-6 sm:grid-cols-3">
              {[
                {
                  q: "What counts as a message?",
                  a: "Each thing you send counts once. Replies, regenerations and tool results do not.",
                },
                {
                  q: "Can I change plans?",
                  a: "Yes, monthly or yearly, from your workspace settings. Changes apply at the next cycle.",
                },
                {
                  q: "Do you train on my data?",
                  a: "No. Your chats and documents are not used to train models, and you can delete everything in Settings.",
                },
              ].map((item) => (
                <div key={item.q}>
                  <h3 className="font-heading text-[13.5px] font-semibold text-ink">{item.q}</h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-soft">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
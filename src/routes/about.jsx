import { createFileRoute } from "@tanstack/react-router";
import { Compass, Feather, Lock } from "lucide-react";
import SiteLayout from "@/components/site/SiteLayout";
import ContactForm from "@/components/site/ContactForm";
import { GradientLink, SectionHeading } from "@/components/site/ui";

const PRINCIPLES = [
  {
    icon: Compass,
    title: "Useful before impressive",
    text: "Elyra answers the question you asked. Depth is available, but never forced on you.",
  },
  {
    icon: Feather,
    title: "Quiet by design",
    text: "No streaks, no nudges, no gamified pressure. The app waits until you need it.",
  },
  {
    icon: Lock,
    title: "Yours to keep",
    text: "Chats, memory and documents belong to your account. Export or delete them whenever you want.",
  },
];

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Elyra · About" },
      { property: "og:title", content: "About Elyra · Useful before impressive" },
      {
        property: "og:description",
        content: "Why Elyra is quiet by design, how memory works, and what we do with your data.",
      },
      { property: "og:url", content: "/about" },
      { name: "twitter:title", content: "About Elyra · Useful before impressive" },
      {
        name: "description",
        content: "Why Elyra exists: a calm, private AI assistant for everyday thinking, writing and paperwork.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <SiteLayout>
      <section className="px-5 pt-14 sm:px-6 sm:pt-20">
        <div className="mx-auto max-w-shell">
          <SectionHeading
            align="left"
            label="About"
            title="An assistant that remembers,"
            gradient="without making a fuss."
            subtitle="Most AI tools are built to be impressive in a demo. Elyra is built to be used on a Tuesday afternoon, with a contract open in one tab and a difficult email in another."
          />
          <div className="mt-8 flex flex-wrap gap-2">
            <GradientLink to="/app">Open Elyra</GradientLink>
          </div>
        </div>
      </section>

      <section className="px-5 py-14 sm:px-6">
        <div className="mx-auto grid max-w-shell gap-3 sm:grid-cols-3">
          {PRINCIPLES.map(({ icon: Icon, title, text }) => (
            <article key={title} className="panel p-5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-lavender text-brandink">
                <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h2 className="mt-3 font-heading text-[15px] font-semibold text-ink">{title}</h2>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="px-5 pb-14 sm:px-6">
        <div className="mx-auto grid max-w-shell gap-3 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-3">
            {[
              {
                id: "privacy",
                title: "Privacy",
                text: "Your chats, memories and uploaded documents are tied to your account and visible only to you. Incognito chats are never written to storage. We do not sell data or use it to train models.",
              },
              {
                id: "terms",
                title: "Terms",
                text: "Elyra gives general information, not professional advice. For legal, medical or financial decisions, check with someone qualified. Plans renew until cancelled, and you can cancel from your workspace settings at any time.",
              },
              {
                id: "security",
                title: "Security",
                text: "Accounts are protected by email verification, optional two-factor authentication and per-user access rules on every record. Uploaded files are stored privately and opened through short-lived links.",
              },
              {
                id: "data",
                title: "Your data",
                text: "Settings has one-tap export of your full history, a delete-all for chats and a separate clear for memory. Deletion is permanent — nothing is kept in an archive.",
              },
            ].map((item) => (
              <article key={item.id} id={item.id} className="panel p-5">
                <h2 className="font-heading text-[14.5px] font-semibold text-ink">{item.title}</h2>
                <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{item.text}</p>
              </article>
            ))}
          </div>
          <div id="contact">
            <ContactForm />
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
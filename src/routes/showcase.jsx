import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Sparkles } from "lucide-react";
import SiteLayout from "@/components/site/SiteLayout";
import { GradientLink, SectionHeading } from "@/components/site/ui";
import { listShowcase } from "@/lib/server-fns";
import { getLens } from "@/lib/lenses";

export const Route = createFileRoute("/showcase")({
  loader: () => listShowcase(),
  head: () => ({
    meta: [
      { title: "Elyra · Showcase" },
      { name: "description", content: "Real chats people chose to publish. See how Elyra answers, thinks and plans." },
      { property: "og:title", content: "Elyra showcase · Chats people published" },
      { property: "og:description", content: "Real conversations, shared by the people who had them." },
      { property: "og:url", content: "/showcase" },
    ],
  }),
  component: ShowcasePage,
});

function ShowcasePage() {
  const items = Route.useLoaderData();

  return (
    <SiteLayout>
      <section className="px-5 pt-14 sm:px-6 sm:pt-20">
        <SectionHeading
          label="Public gallery"
          title="Chats people chose to"
          gradient="publish."
          subtitle="A read-only look at how Elyra answers. Nothing here was shared without its author turning it on."
        />
        <div className="mx-auto mt-10 grid max-w-5xl gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Link key={item.id} to="/share/$id" params={{ id: item.id }} className="panel lift flex flex-col p-4">
              <span className="flex items-center gap-2">
                <span className="mono-label text-brandink">{getLens(item.lens).name}</span>
                <ArrowUpRight className="ml-auto h-3.5 w-3.5 text-ink-muted" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="mt-1.5 line-clamp-2 font-heading text-[14px] font-semibold text-ink">{item.title}</span>
              <span className="mt-1.5 line-clamp-4 text-[12.5px] leading-relaxed text-ink-soft">{item.excerpt}</span>
            </Link>
          ))}
        </div>
        {items.length === 0 && (
          <div className="panel mx-auto mt-10 max-w-lg p-8 text-center">
            <Sparkles className="mx-auto h-5 w-5 text-ink-muted" strokeWidth={1.75} />
            <p className="mt-2 text-[13.5px] text-ink-soft">Nothing published yet.</p>
            <p className="mt-1 text-[12.5px] text-ink-muted">Share a chat and choose to show it here.</p>
          </div>
        )}
        <div className="mt-10 flex justify-center">
          <GradientLink to="/app">Open Elyra</GradientLink>
        </div>
      </section>
    </SiteLayout>
  );
}
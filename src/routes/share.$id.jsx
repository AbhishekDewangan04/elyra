import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";
import { getSharedChat } from "@/lib/server-fns";
import { Logo } from "@/components/site/ui";

export const Route = createFileRoute("/share/$id")({
  loader: async ({ params }) => {
    const chat = await getSharedChat({ data: { id: params.id } });
    if (!chat) throw notFound();
    return chat;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "Shared chat"} · Elyra` },
      { name: "description", content: "A read-only chat shared from Elyra." },
      { property: "og:title", content: `${loaderData?.title ?? "Shared chat"} · Elyra` },
      { property: "og:description", content: "A read-only chat shared from Elyra." },
      { property: "og:type", content: "article" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SharePage,
});

function SharePage() {
  const chat = Route.useLoaderData();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-line bg-surface/70 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-3xl items-center gap-3 px-4 sm:px-6">
          <Logo />
          <span className="mono-label ml-auto">Shared chat</span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <h1 className="font-heading text-[24px] font-bold tracking-[-0.03em] text-ink sm:text-[30px]">
          {chat.title}
        </h1>

        <div className="mt-6 flex flex-col gap-5">
          {chat.messages.map((message) =>
            message.role === "user" ? (
              <div key={message.id} className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-br-md bg-lavender px-4 py-2.5 text-[14.5px] leading-relaxed text-brandink">
                  {message.content}
                </div>
              </div>
            ) : (
              <div key={message.id} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-1 via-brand-2 to-brand-3 text-[11px] font-bold text-white"
                >
                  E
                </span>
                <div className="chat-md min-w-0 flex-1">
                  <ReactMarkdown>{message.content}</ReactMarkdown>
                </div>
              </div>
            ),
          )}
        </div>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-3 px-4 py-6 sm:px-6">
          <p className="text-[12.5px] text-ink-muted">Made with Elyra</p>
          <Link
            to="/register"
            className="btn-gradient ml-auto inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-semibold"
          >
            Try Elyra
          </Link>
        </div>
      </footer>
    </div>
  );
}
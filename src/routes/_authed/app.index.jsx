import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import ChatView from "@/components/chat/ChatView";
import { db } from "@/lib/db";

export const Route = createFileRoute("/_authed/app/")({
  head: () => ({
    meta: [
      { title: "Chat · Elyra" },
      { name: "description", content: "Talk to Elyra with memory, lenses and answer styles that fit the moment." },
      { property: "og:title", content: "Chat · Elyra" },
      { property: "og:description", content: "Talk to Elyra with memory, lenses and answer styles that fit the moment." },
      { property: "og:url", content: "/app" },
      { name: "robots", content: "noindex" },
    ],
  }),
  validateSearch: (search) => ({
    c: search.c,
    lens: search.lens,
    project: search.project,
    q: search.q,
    new: search.new,
  }),
  component: ChatRoute,
});

function ChatRoute() {
  const { c, lens, project, q, new: isNew } = Route.useSearch();
  const navigate = useNavigate();

  useEffect(() => {
    if (c || lens || project || q || isNew) return;
    let alive = true;
    db.Conversation.list({ sort: "-updated_date", limit: 10 })
      .then((page) => {
        if (!alive) return;
        const last = (page.items ?? []).find((item) => !item.incognito);
        if (last?.id) {
          navigate({ to: "/app", search: { c: last.id }, replace: true });
        }
      })
      .catch(() => null);
    return () => {
      alive = false;
    };
  }, [c, lens, project, q, isNew, navigate]);

  return <ChatView conversationId={c} lens={lens} projectId={project} initialText={q} />;
}

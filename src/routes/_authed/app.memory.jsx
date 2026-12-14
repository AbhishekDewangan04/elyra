import { createFileRoute } from "@tanstack/react-router";
import MemoryBoard from "@/components/memory/MemoryBoard";

export const Route = createFileRoute("/_authed/app/memory")({
  head: () => ({
    meta: [
      { title: "Memory · Elyra" },
      { name: "description", content: "The facts Elyra keeps about you, grouped, connected and editable." },
      { property: "og:title", content: "Memory · Elyra" },
      { property: "og:description", content: "The facts Elyra keeps about you, grouped, connected and editable." },
      { property: "og:url", content: "/app/memory" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MemoryBoard,
});
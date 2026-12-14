import { createFileRoute } from "@tanstack/react-router";
import BookmarksBoard from "@/components/bookmarks/BookmarksBoard";

export const Route = createFileRoute("/_authed/app/bookmarks")({
  head: () => ({
    meta: [
      { title: "Bookmarks · Elyra" },
      { name: "description", content: "Answers you saved from your chats, with notes, ready when you need them." },
      { property: "og:title", content: "Bookmarks · Elyra" },
      { property: "og:description", content: "Answers you saved from your chats, with notes, ready when you need them." },
      { property: "og:url", content: "/app/bookmarks" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: BookmarksBoard,
});
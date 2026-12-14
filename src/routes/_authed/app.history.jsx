import { createFileRoute } from "@tanstack/react-router";
import HistoryBoard from "@/components/app/HistoryBoard";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authed/app/history")({
  head: () => pageMeta({ title: "History", description: "Search, pin, rename, and manage your past chats." }),
  component: HistoryRoute,
});

function HistoryRoute() {
  return <HistoryBoard />;
}

import { createFileRoute } from "@tanstack/react-router";
import InboxBoard from "@/components/inbox/InboxBoard";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authed/app/inbox")({
  ssr: false,
  head: () => pageMeta({ title: "Smart inbox", description: "Paste a message and get the gist, the intent and three replies." }),
  component: InboxBoard,
});
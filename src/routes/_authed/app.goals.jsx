import { createFileRoute } from "@tanstack/react-router";
import GoalsBoard from "@/components/goals/GoalsBoard";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authed/app/goals")({
  ssr: false,
  head: () => pageMeta({ title: "Goals", description: "Track targets, nudge progress and get a weekly check-in." }),
  component: GoalsBoard,
});
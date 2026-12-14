import { createFileRoute } from "@tanstack/react-router";
import AgentBoard from "@/components/agent/AgentBoard";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authed/app/agent")({
  ssr: false,
  head: () => pageMeta({ title: "Agent mode", description: "State a goal, approve a plan, watch it run." }),
  component: AgentBoard,
});
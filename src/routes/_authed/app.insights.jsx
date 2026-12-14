import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { LoadingBlock } from "@/components/common/States";
import { pageMeta } from "@/lib/seo";

const InsightsBoard = lazy(() => import("@/components/insights/InsightsBoard"));

export const Route = createFileRoute("/_authed/app/insights")({
  head: () =>
    pageMeta({
      title: "Insights",
      description: "Your chats, messages, memories, focus minutes and lens usage in one calm panel.",
      path: "/app/insights",
    }),
  component: InsightsRoute,
});

function InsightsRoute() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
          <LoadingBlock rows={4} />
        </div>
      }
    >
      <InsightsBoard />
    </Suspense>
  );
}
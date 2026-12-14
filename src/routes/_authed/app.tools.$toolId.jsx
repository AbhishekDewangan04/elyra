import { createFileRoute } from "@tanstack/react-router";
import ToolRunner from "@/components/tools/ToolRunner";
import { getTool } from "@/lib/tools";

export const Route = createFileRoute("/_authed/app/tools/$toolId")({
  head: ({ params }) => {
    const tool = getTool(params.toolId);
    return { meta: [{ title: `Elyra · ${tool?.name ?? "Tool"}` }] };
  },
  validateSearch: (search) => ({ q: search.q }),
  component: ToolPage,
});

function ToolPage() {
  const { toolId } = Route.useParams();
  const { q } = Route.useSearch();
  return <ToolRunner toolId={toolId} initialText={q} />;
}
import { createFileRoute } from "@tanstack/react-router";
import PromptLibrary from "@/components/prompts/PromptLibrary";

export const Route = createFileRoute("/_authed/app/prompts")({
  head: () => ({
    meta: [
      { title: "Prompt library · Elyra" },
      { name: "description", content: "Reusable prompts for work, study and writing, ready to send in one click." },
      { property: "og:title", content: "Prompt library · Elyra" },
      { property: "og:description", content: "Reusable prompts for work, study and writing, ready to send in one click." },
      { property: "og:url", content: "/app/prompts" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PromptLibrary,
});
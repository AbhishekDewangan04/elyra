import { createFileRoute } from "@tanstack/react-router";
import SettingsPanel from "@/components/settings/SettingsPanel";

export const Route = createFileRoute("/_authed/app/settings")({
  head: () => ({
    meta: [
      { title: "Settings · Elyra" },
      { name: "description", content: "Tune tone, language, memory and confidence, then export or clear your data." },
      { property: "og:title", content: "Settings · Elyra" },
      { property: "og:description", content: "Tune tone, language, memory and confidence, then export or clear your data." },
      { property: "og:url", content: "/app/settings" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SettingsPanel,
});
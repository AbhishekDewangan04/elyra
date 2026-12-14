import { createFileRoute } from "@tanstack/react-router";

const manifest = {
  name: "Elyra — personal AI assistant",
  short_name: "Elyra",
  description: "Elyra remembers what matters, explains in plain language, and helps you finish real work.",
  start_url: "/app",
  scope: "/",
  display: "standalone",
  background_color: "#FAFAFC",
  theme_color: "#6D4AFF",
  orientation: "portrait-primary",
  icons: [
    { src: "/api/icon", sizes: "any", type: "image/svg+xml", purpose: "any" },
    { src: "/api/icon", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
  ],
  shortcuts: [
    { name: "New chat", url: "/app" },
    { name: "Focus mode", url: "/focus" },
    { name: "Insights", url: "/app/insights" },
  ],
};

export const Route = createFileRoute("/api/manifest")({
  server: {
    handlers: {
      GET: async () =>
        new Response(JSON.stringify(manifest), {
          headers: { "content-type": "application/manifest+json", "cache-control": "public, max-age=3600" },
        }),
    },
  },
});
import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/auth/LoginPage";

export const Route = createFileRoute("/login")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Sign in · Elyra" },
      { name: "description", content: "Sign in to Elyra and pick up where you left off." },
      { property: "og:title", content: "Sign in · Elyra" },
      { property: "og:description", content: "Sign in to Elyra and pick up where you left off." },
    ],
  }),
  component: LoginPage,
});
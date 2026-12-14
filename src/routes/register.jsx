import { createFileRoute } from "@tanstack/react-router";
import { RegisterPage } from "@/components/auth/RegisterPage";

export const Route = createFileRoute("/register")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Create an account · Elyra" },
      { name: "description", content: "Create your Elyra account. Free to start, no card needed." },
      { property: "og:title", content: "Create an account · Elyra" },
      { property: "og:description", content: "Create your Elyra account. Free to start, no card needed." },
    ],
  }),
  component: RegisterPage,
});
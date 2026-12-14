import { createFileRoute } from "@tanstack/react-router";
import { ForgotPasswordPage } from "@/components/auth/ForgotPasswordPage";

export const Route = createFileRoute("/forgot-password")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Reset your password · Elyra" },
      { name: "description", content: "We'll email you a link to set a new password." },
      { property: "og:title", content: "Reset your password · Elyra" },
    ],
  }),
  component: ForgotPasswordPage,
});
import { createFileRoute } from "@tanstack/react-router";
import TasksBoard from "@/components/tasks/TasksBoard";

export const Route = createFileRoute("/_authed/app/tasks")({
  head: () => ({
    meta: [
      { title: "Tasks · Elyra" },
      { name: "description", content: "Action items pulled from your chats, with due dates and a clear done state." },
      { property: "og:title", content: "Tasks · Elyra" },
      { property: "og:description", content: "Action items pulled from your chats, with due dates and a clear done state." },
      { property: "og:url", content: "/app/tasks" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: TasksBoard,
});
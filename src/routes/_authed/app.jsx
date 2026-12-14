import { createFileRoute, Outlet } from "@tanstack/react-router";
import AppShell from "@/components/app/AppShell";

export const Route = createFileRoute("/_authed/app")({
  component: AppLayout,
});

function AppLayout() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
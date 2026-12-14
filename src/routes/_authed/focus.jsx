import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import ChatView from "@/components/chat/ChatView";
import Pomodoro from "@/components/focus/Pomodoro";
import { BrandMark } from "@/components/site/ui";
import { SettingsProvider } from "@/lib/settings-context";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authed/focus")({
  ssr: false,
  validateSearch: (search) => ({ c: search.c, lens: search.lens }),
  head: () =>
    pageMeta({
      title: "Focus mode",
      description: "A distraction-free chat with Elyra, with an optional Pomodoro timer.",
      path: "/focus",
    }),
  component: FocusPage,
});

function FocusPage() {
  const { c, lens } = Route.useSearch();

  return (
    <div className="flex h-[100dvh] flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line bg-surface/80 px-4 backdrop-blur">
        <Link to="/app" search={c ? { c } : {}} aria-label="Leave focus mode" className="inline-flex items-center gap-2">
          <ArrowLeft className="h-4 w-4 text-ink-soft" strokeWidth={1.9} />
          <BrandMark className="h-7 w-7" iconClass="h-3.5 w-3.5" />
        </Link>
        <span className="mono-label">Focus mode</span>
        <div className="ml-auto">
          <Pomodoro conversationId={c} lens={lens} />
        </div>
      </header>
      <main className="min-h-0 flex-1">
        <SettingsProvider>
          <ChatView conversationId={c} lens={lens} />
        </SettingsProvider>
      </main>
    </div>
  );
}
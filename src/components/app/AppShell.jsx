import { db } from "@/lib/db";
import { useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import AmbientGlow from "@/components/app/AmbientGlow";
import Sidebar from "@/components/app/Sidebar";
import Topbar from "@/components/app/Topbar";
import CommandPalette from "@/components/app/CommandPalette";
import AskElyra from "@/components/app/AskElyra";
import GuidedTour from "@/components/app/GuidedTour";
import InstallPrompt from "@/components/app/InstallPrompt";
import OnboardingModal from "@/components/app/OnboardingModal";
import ShortcutsOverlay from "@/components/app/ShortcutsOverlay";
import { SettingsProvider, useSettings } from "@/lib/settings-context";
import { CONVERSATIONS_CHANGED } from "@/lib/appEvents";
import { useAuth } from "@/lib/AuthContext";
import { useTheme } from "@/lib/theme";

function ThemeSync() {
  const { settings } = useSettings();
  const { theme, setTheme } = useTheme();
  const applied = useRef(false);

  useEffect(() => {
    if (applied.current || !settings?.theme) return;
    applied.current = true;
    if (settings.theme !== theme) setTheme(settings.theme);
  }, [settings, theme, setTheme]);

  return null;
}

function Shell({ children }) {
  const { user } = useAuth();
  const { settings, update } = useSettings();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const search = useRouterState({ select: (s) => s.location.search });
  const [conversations, setConversations] = useState([]);
  const [projects, setProjects] = useState([]);
  const [folders, setFolders] = useState([]);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  async function loadLists() {
    const [conversationPage, projectPage, folderPage] = await Promise.all([
      db.Conversation.list({ sort: "-updated_date", limit: 200 }).catch((err) => {
        if (import.meta.env.DEV) console.error("[Sidebar] Conversation.list failed:", err);
        return { items: [] };
      }),
      db.Project.list({ sort: "-created_date", limit: 20 }).catch(() => ({ items: [] })),
      db.Folder.list({ sort: "created_date", limit: 30 }).catch(() => ({ items: [] })),
    ]);
    setConversations((conversationPage.items ?? []).filter((c) => !c.incognito));
    setProjects(projectPage.items ?? []);
    setFolders(folderPage?.items ?? []);
  }

  useEffect(() => {
    if (!user?.uid) return;
    loadLists().catch(() => null);
    const handler = () => loadLists().catch(() => null);
    window.addEventListener(CONVERSATIONS_CHANGED, handler);
    return () => window.removeEventListener(CONVERSATIONS_CHANGED, handler);
  }, [user?.uid]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      const tag = event.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || event.target?.isContentEditable) return;
      if (event.key === "?") {
        event.preventDefault();
        setShortcutsOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const activeId = search?.c;

  return (
    <div className="relative isolate flex h-[100dvh] overflow-hidden bg-background">
      <a
        href="#elyra-main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-surface focus:px-3 focus:py-1.5 focus:text-[12px] focus:font-semibold focus:text-ink"
      >
        Skip to content
      </a>
      <AmbientGlow />
      <div className="hidden shrink-0 lg:block">
        <Sidebar
          conversations={conversations}
          projects={projects}
          folders={folders}
          activeId={activeId}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((v) => !v)}
          onProjectsChanged={loadLists}
        />
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
          />
          <div className="absolute inset-y-0 left-0 flex">
            <Sidebar
              conversations={conversations}
              projects={projects}
              folders={folders}
              activeId={activeId}
              collapsed={false}
              onToggleCollapse={() => setMobileOpen(false)}
              onProjectsChanged={loadLists}
            />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="m-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenPalette={() => setPaletteOpen(true)} onOpenMobile={() => setMobileOpen(true)} />
        <div id="elyra-main" className="min-h-0 flex-1 overflow-y-auto">
          {children}
        </div>
      </div>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} conversations={conversations} />
      <AskElyra />
      <OnboardingModal open={settings?.onboarded === false} />
      <GuidedTour
        open={settings?.onboarded === true && settings?.toured !== true}
        onDone={() => update({ toured: true })}
      />
      <ShortcutsOverlay open={shortcutsOpen} onOpenChange={setShortcutsOpen} />
      <InstallPrompt />
      <ThemeSync />
    </div>
  );
}

export default function AppShell({ children }) {
  return (
    <SettingsProvider>
      <Shell>{children}</Shell>
    </SettingsProvider>
  );
}
import { Link, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  Bookmark,
  Brain,
  History,
  Inbox,
  Library,
  ListChecks,
  MessageSquare,
  Mic,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Route,
  Search,
  Settings as SettingsIcon,
  Shield,
  Target,
  Wrench,
} from "lucide-react";
import { Image } from "@/components/ui/image";
import { useMemo, useState } from "react";
import { BrandMark, Logo } from "@/components/site/ui";
import ConversationList from "@/components/app/ConversationList";
import Folders from "@/components/app/Folders";
import ProjectList from "@/components/app/ProjectList";
import { useAuth } from "@/lib/AuthContext";
import { useSettings } from "@/lib/settings-context";
import useDebouncedValue from "@/lib/useDebouncedValue";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/app", label: "Chat", icon: MessageSquare, exact: true },
  { to: "/app/history", label: "History", icon: History },
  { to: "/app/tools", label: "Tools", icon: Wrench },
  { to: "/app/prompts", label: "Prompt library", icon: Library },
  { to: "/app/bookmarks", label: "Bookmarks", icon: Bookmark },
  { to: "/app/tasks", label: "Tasks", icon: ListChecks },
  { to: "/app/memory", label: "Memory", icon: Brain },
  { to: "/app/insights", label: "Insights", icon: BarChart3 },
  { to: "/app/settings", label: "Settings", icon: SettingsIcon },
];

const MODES = [
  { to: "/app/agent", label: "Agent", icon: Route },
  { to: "/app/inbox", label: "Inbox", icon: Inbox },
  { to: "/app/goals", label: "Goals", icon: Target },
  { to: "/app/voice", label: "Voice", icon: Mic },
];

function NavItem({ item, collapsed, active }) {
  return (
    <Link
      to={item.to}
      title={item.label}
      className={cn(
        "flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium transition",
        active ? "bg-lavender text-brandink" : "text-ink-soft hover:bg-surface-2 hover:text-ink",
        collapsed && "justify-center px-0",
      )}
    >
      <item.icon className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      {!collapsed && <span className="truncate">{item.label}</span>}
    </Link>
  );
}

export default function Sidebar({ conversations, projects, folders = [], activeId, collapsed, onToggleCollapse, onProjectsChanged }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user } = useAuth();
  const { settings } = useSettings();
  const displayName = settings?.display_name || user?.full_name || "";
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, 200);
  const [activeTag, setActiveTag] = useState("");
  const [recentLimit, setRecentLimit] = useState(15);

  const nav = user?.role === "admin" ? [...NAV, { to: "/admin", label: "Admin", icon: Shield }] : NAV;

  const tags = useMemo(() => {
    const all = conversations.flatMap((conversation) => conversation.tags ?? []);
    return [...new Set(all)].slice(0, 10);
  }, [conversations]);

  const filtered = useMemo(() => {
    const term = debouncedQuery.trim().toLowerCase();
    return conversations.filter((conversation) => {
      if (activeTag && !(conversation.tags ?? []).includes(activeTag)) return false;
      if (term && !conversation.title?.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [conversations, debouncedQuery, activeTag]);

  const pinned = filtered.filter((c) => c.pinned);
  const allRecent = filtered.filter((c) => !c.pinned);
  const recent = allRecent.slice(0, recentLimit);

  return (
    <div className={cn("flex h-full flex-col border-r border-line bg-surface/80 backdrop-blur", collapsed ? "w-[72px]" : "w-[268px]")}>
      <div className={cn("flex h-16 items-center px-3", collapsed ? "justify-center" : "justify-between")}>
        {collapsed ? <BrandMark /> : <Logo />}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden text-ink-muted transition hover:text-ink lg:inline-flex"
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
      </div>

      <div className="px-3">
        <Link
          to="/app"
          search={{ new: "1" }}
          title="New chat"
          className={cn(
            "btn-gradient flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-[13px] font-semibold",
            collapsed && "px-0",
          )}
        >
          <Plus className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
          {!collapsed && "New chat"}
        </Link>
      </div>

      {!collapsed && (
        <div className="relative mt-3 px-3">
          <Search className="absolute left-5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" strokeWidth={1.75} aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            aria-label="Search chats"
            className="w-full rounded-xl border border-line bg-surface-2/60 py-2 pl-8 pr-3 text-[12.5px] text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-1/25"
          />
        </div>
      )}

      {!collapsed && (
        <div className="mt-2 grid grid-cols-2 gap-1 px-3">
          {MODES.map((mode) => (
            <Link
              key={mode.to}
              to={mode.to}
              className={cn(
                "flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11.5px] font-medium transition",
                pathname.startsWith(mode.to)
                  ? "border-brand-1/40 bg-lavender text-brandink"
                  : "border-line text-ink-soft hover:text-ink",
              )}
            >
              <mode.icon className="h-3 w-3" strokeWidth={1.9} aria-hidden="true" />
              {mode.label}
            </Link>
          ))}
        </div>
      )}

      {!collapsed && tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1 px-3">
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setActiveTag(activeTag === tag ? "" : tag)}
              aria-pressed={activeTag === tag}
              className={cn(
                "rounded-full border px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] transition",
                activeTag === tag
                  ? "border-brand-1/40 bg-lavender text-brandink"
                  : "border-line text-ink-muted hover:text-ink",
              )}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      <nav className="mt-3 space-y-0.5 px-3" aria-label="Workspace">
        {nav.map((item) => (
          <NavItem
            key={item.to}
            item={item}
            collapsed={collapsed}
            active={item.exact ? pathname === item.to : pathname.startsWith(item.to)}
          />
        ))}
      </nav>

      <div
        className="mt-2 flex-1 overflow-y-auto px-3 pb-3"
        onScroll={(e) => {
          const el = e.currentTarget;
          if (recentLimit < allRecent.length && el.scrollTop + el.clientHeight >= el.scrollHeight - 40) {
            setRecentLimit((n) => n + 15);
          }
        }}
      >
        <ConversationList title="Pinned" items={pinned} folders={folders} activeId={activeId} collapsed={collapsed} />
        <Folders conversations={conversations} collapsed={collapsed} onChanged={onProjectsChanged} />
        {!collapsed && <ProjectList projects={projects} collapsed={collapsed} onChanged={onProjectsChanged} />}
        <ConversationList title="Recent" items={recent} folders={folders} activeId={activeId} collapsed={collapsed} />
      </div>

      <div className="border-t border-line p-3">
        {!collapsed && (
          <div className="mb-2 flex items-center gap-2 rounded-xl border border-line bg-surface px-2.5 py-2">
            {user?.avatar_url ? (
              <Image
                src={user.avatar_url}
                alt=""
                className="h-7 w-7 shrink-0 rounded-full object-cover"
                fittingType="fill"
              />
            ) : (
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-1 via-brand-2 to-brand-3 text-[11px] font-bold text-white">
                {(displayName || user?.email || "E").charAt(0).toUpperCase()}
              </span>
            )}
            <span className="min-w-0">
              <span className="block truncate text-[12.5px] font-medium text-ink">{displayName || "Your account"}</span>
              <span className="block truncate text-[11px] text-ink-muted">{user?.email}</span>
            </span>
          </div>
        )}
        <div
          className={cn(
            "flex items-center gap-2 rounded-xl border border-line bg-surface-2/70 px-2.5 py-2",
            collapsed && "justify-center px-0",
          )}
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
          </span>
          {!collapsed && (
            <span>
              <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft">System live</span>
              <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-ink-muted">Online · Fast</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
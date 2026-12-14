import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, Moon, Search, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { Image } from "@/components/ui/image";
import NotificationsBell from "@/components/app/NotificationsBell";
import { useAuth } from "@/lib/AuthContext";
import { useSettings } from "@/lib/settings-context";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

const TIPS = [
  "Tip · Press Cmd+K to switch lens",
  "Tip · Memory saves one useful fact per chat",
  "Tip · Compare mode shows two answers side by side",
  "Tip · Incognito chats leave nothing behind",
  "Tip · Drop a PDF on Document desk to read it fast",
];

const CRUMBS = {
  "/app": "Chat",
  "/app/tools": "Tools",
  "/app/prompts": "Prompt library",
  "/app/bookmarks": "Bookmarks",
  "/app/tasks": "Tasks",
  "/app/memory": "Memory",
  "/app/insights": "Insights",
  "/app/settings": "Settings",
  "/app/agent": "Agent mode",
  "/app/inbox": "Smart inbox",
  "/app/goals": "Goals",
  "/app/voice": "Voice orb",
  "/admin": "Admin",
};

function useCrumb() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (CRUMBS[pathname]) return CRUMBS[pathname];
  if (pathname.startsWith("/app/tools/")) return `Tools > ${pathname.split("/").pop().replace(/-/g, " ")}`;
  return "Chat";
}

export default function Topbar({ onOpenPalette, onOpenMobile }) {
  const crumb = useCrumb();
  const { user } = useAuth();
  const { settings, update } = useSettings();
  const { resolved, toggle } = useTheme();
  const [tip, setTip] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTip((t) => (t + 1) % TIPS.length), 6000);
    return () => clearInterval(timer);
  }, []);

  function changeTheme() {
    toggle();
    update({ theme: resolved === "dark" ? "light" : "dark" });
  }

  return (
    <div className="border-b border-line bg-surface/70 backdrop-blur">
      <div className="flex h-14 items-center gap-3 px-3 sm:px-5">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line text-ink-soft lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        <p className="mono-label truncate">
          Elyra <span className="text-ink-muted/60">&gt;</span>{" "}
          <span className="text-ink-soft">{crumb}</span>
        </p>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenPalette}
            className="hidden items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-[12px] text-ink-muted transition hover:text-ink sm:flex"
          >
            <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="font-mono text-[10px] uppercase tracking-[0.12em]">Cmd K</span>
          </button>

          <select
            aria-label="Reply language"
            value={settings?.language ?? "English"}
            onChange={(e) => update({ language: e.target.value })}
            className="hidden rounded-full border border-line bg-surface px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft outline-none sm:block"
          >
            {["English", "Hindi", "Hinglish"].map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={changeTheme}
            aria-label="Toggle theme"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-ink-soft transition hover:text-ink"
          >
            {resolved === "dark" ? <Sun className="h-4 w-4" strokeWidth={1.75} /> : <Moon className="h-4 w-4" strokeWidth={1.75} />}
          </button>

          <NotificationsBell />

          <Link
            to="/app/settings"
            aria-label="Account settings"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface py-0.5 pl-0.5 pr-2.5 transition hover:border-brand-1/40"
          >
            {user?.avatar_url ? (
              <Image
                src={user.avatar_url}
                alt=""
                className="h-8 w-8 shrink-0 rounded-full object-cover"
                fittingType="fill"
              />
            ) : (
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-1 via-brand-2 to-brand-3 text-[12px] font-bold text-white">
                {(settings?.display_name || user?.full_name || user?.email || "E").charAt(0).toUpperCase()}
              </span>
            )}
            <span className="hidden max-w-[110px] truncate text-[12px] font-medium text-ink-soft sm:block">
              {(settings?.display_name || user?.full_name)?.trim().split(" ")[0] || user?.email || "You"}
            </span>
          </Link>
        </div>
      </div>

      <div className={cn("overflow-hidden border-t border-line/70 px-3 py-1.5 sm:px-5")}>
        <p key={tip} className="mono-label animate-rise text-[10px]">
          {TIPS[tip]}
        </p>
      </div>
    </div>
  );
}
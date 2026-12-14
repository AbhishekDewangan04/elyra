import { db } from "@/lib/db";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Bookmark, ListChecks, Loader2, MessageSquare, Moon, Plus, Search, Sparkles, Wrench } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { LENSES } from "@/lib/lenses";
import { routeRequest } from "@/lib/server-fns";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

const QUICK = [
  { id: "tools", label: "Open tools", icon: Wrench, to: "/app/tools" },
  { id: "memory", label: "Open memory", icon: Sparkles, to: "/app/memory" },
  { id: "prompts", label: "Open prompt library", icon: MessageSquare, to: "/app/prompts" },
  { id: "bookmarks", label: "Open bookmarks", icon: Bookmark, to: "/app/bookmarks" },
  { id: "tasks", label: "Open tasks", icon: ListChecks, to: "/app/tasks" },
];

function Highlight({ text, term }) {
  const index = text.toLowerCase().indexOf(term.toLowerCase());
  if (index === -1) return text.slice(0, 110);
  const start = Math.max(0, index - 36);
  return (
    <>
      {start > 0 && "…"}
      {text.slice(start, index)}
      <mark className="rounded bg-brand-1/20 px-0.5 text-brandink">{text.slice(index, index + term.length)}</mark>
      {text.slice(index + term.length, index + term.length + 80)}
    </>
  );
}

export default function CommandPalette({ open, onOpenChange, conversations }) {
  const navigate = useNavigate();
  const { toggle } = useTheme();
  const route = useServerFn(routeRequest);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const [hits, setHits] = useState([]);
  const [routing, setRouting] = useState(false);

  useEffect(() => {
    if (open) {
      setQuery("");
      setCursor(0);
      setHits([]);
    }
  }, [open]);

  useEffect(() => {
    const term = query.trim();
    if (!open || term.length < 2) {
      setHits([]);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(() => {
      db.Message.filter({ content: { $regex: term } }, { sort: "-created_date", limit: 6 })
        .then((page) => {
          if (!cancelled) setHits(page.items ?? []);
        })
        .catch(() => {
          if (!cancelled) setHits([]);
        });
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, open]);

  const actions = useMemo(() => {
    const term = query.trim().toLowerCase();
    const items = [
      { id: "new", label: "New chat", icon: Plus, run: () => navigate({ to: "/app", search: {} }) },
      { id: "theme", label: "Toggle theme", icon: Moon, run: () => toggle() },
      ...QUICK.map((item) => ({ id: item.id, label: item.label, icon: item.icon, run: () => navigate({ to: item.to }) })),
      ...LENSES.map((lens) => ({
        id: `lens-${lens.id}`,
        label: `Switch lens · ${lens.name}`,
        icon: Sparkles,
        run: () => navigate({ to: "/app", search: { lens: lens.id } }),
      })),
      ...conversations.slice(0, 20).map((conversation) => ({
        id: `c-${conversation.id}`,
        label: conversation.title,
        icon: MessageSquare,
        run: () => navigate({ to: "/app", search: { c: conversation.id } }),
      })),
    ];
    const matches = term ? items.filter((item) => item.label.toLowerCase().includes(term)).slice(0, 8) : items.slice(0, 12);
    const messageHits = hits.map((hit) => ({
      id: `m-${hit.id}`,
      label: conversations.find((item) => item.id === hit.conversation_id)?.title ?? "Message",
      snippet: hit.content,
      icon: Search,
      run: () => navigate({ to: "/app", search: { c: hit.conversation_id } }),
    }));
    return [...matches, ...messageHits];
  }, [query, conversations, hits, navigate, toggle]);

  function choose(action) {
    action.run();
    onOpenChange(false);
  }

  async function doAnything() {
    setRouting(true);
    try {
      const res = await route({ data: { text: query.trim() } });
      if (res.tool && res.tool !== "chat") {
        navigate({ to: "/app/tools/$toolId", params: { toolId: res.tool }, search: { q: res.text } });
      } else {
        navigate({ to: "/app", search: { q: res.text } });
      }
      onOpenChange(false);
    } catch {
      toast("Couldn't route that — try rephrasing.");
    } finally {
      setRouting(false);
    }
  }

  function onKeyDown(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setCursor((value) => Math.min(actions.length - 1, value + 1));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setCursor((value) => Math.max(0, value - 1));
    }
    if (event.key === "Enter" && actions[cursor]) {
      event.preventDefault();
      choose(actions[cursor]);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg gap-0 overflow-hidden rounded-2xl border-line bg-surface p-0">
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <div className="flex items-center gap-2 border-b border-line px-4 py-3">
          <Search className="h-4 w-4 text-ink-muted" strokeWidth={1.75} />
          <input
            autoFocus
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setCursor(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Search chats and messages, switch lens…"
            aria-label="Command palette search"
            className="w-full bg-transparent text-[14px] text-ink placeholder:text-ink-muted focus:outline-none"
          />
        </div>
        {query.trim().length >= 8 && (
          <div className="px-2 pt-2">
            <button
              type="button"
              onClick={doAnything}
              disabled={routing}
              className="flex w-full items-center gap-2.5 rounded-xl border border-brand-1/30 bg-lavender/70 px-3 py-2.5 text-left text-[13px] font-medium text-brandink disabled:opacity-70"
            >
              {routing ? (
                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" strokeWidth={1.75} />
              ) : (
                <Sparkles className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              )}
              <span className="min-w-0 flex-1 truncate">
                {routing ? "Working out the best tool…" : `Do anything · ${query.trim().slice(0, 44)}`}
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            </button>
          </div>
        )}
        <ul className="max-h-[340px] overflow-y-auto p-2">
          {actions.length === 0 && <li className="px-3 py-6 text-center text-[13px] text-ink-muted">Nothing matched.</li>}
          {actions.map((action, index) => (
            <li key={action.id}>
              <button
                type="button"
                onMouseEnter={() => setCursor(index)}
                onClick={() => choose(action)}
                className={cn(
                  "flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] transition",
                  cursor === index ? "bg-lavender text-brandink" : "text-ink-soft hover:bg-surface-2",
                )}
              >
                <action.icon className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{action.label}</span>
                  {action.snippet && (
                    <span className="mt-0.5 block truncate text-[11.5px] text-ink-muted">
                      <Highlight text={action.snippet} term={query.trim()} />
                    </span>
                  )}
                </span>
                {cursor === index && <ArrowRight className="mt-0.5 ml-auto h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />}
              </button>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
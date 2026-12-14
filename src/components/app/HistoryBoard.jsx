import { Link, useNavigate } from "@tanstack/react-router";
import { MessageSquare, Pencil, Pin, PinOff, Search, Star, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { refreshConversations } from "@/lib/appEvents";
import { db } from "@/lib/db";
import { getLens } from "@/lib/lenses";

function groupBucket(iso) {
  const date = new Date(iso || 0);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 86400000;
  const sevenDaysAgo = startOfToday - 6 * 86400000;
  const ts = date.getTime();
  if (ts >= startOfToday) return "Today";
  if (ts >= startOfYesterday) return "Yesterday";
  if (ts >= sevenDaysAgo) return "Last 7 days";
  return "Older";
}

const BUCKET_ORDER = ["Today", "Yesterday", "Last 7 days", "Older"];

export default function HistoryBoard() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [renamingId, setRenamingId] = useState(null);
  const [draftTitle, setDraftTitle] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const page = await db.Conversation.list({ sort: "-updated_date", limit: 300 });
      setItems((page.items ?? []).filter((c) => !c.incognito));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load().catch(() => null);
  }, [load]);

  const grouped = useMemo(() => {
    const term = query.trim().toLowerCase();
    const filtered = items.filter((c) => !term || String(c.title || "").toLowerCase().includes(term));
    const map = new Map(BUCKET_ORDER.map((b) => [b, []]));
    for (const c of filtered) {
      const bucket = groupBucket(c.updated_date || c.created_date);
      map.get(bucket).push(c);
    }
    return BUCKET_ORDER.map((label) => ({ label, items: map.get(label) })).filter((g) => g.items.length > 0);
  }, [items, query]);

  async function toggleBookmark(conversation) {
    const next = !conversation.bookmarked;
    await db.Conversation.update(conversation.id, { bookmarked: next });
    setItems((prev) => prev.map((c) => (c.id === conversation.id ? { ...c, bookmarked: next } : c)));
    refreshConversations();
    toast(next ? "Chat bookmarked" : "Removed from bookmarks");
  }

  async function togglePin(conversation) {
    const next = !conversation.pinned;
    await db.Conversation.update(conversation.id, { pinned: next });
    setItems((prev) => prev.map((c) => (c.id === conversation.id ? { ...c, pinned: next } : c)));
    refreshConversations();
    toast(next ? "Pinned" : "Unpinned");
  }

  async function submitRename(conversation) {
    const nextTitle = draftTitle.trim();
    setRenamingId(null);
    if (!nextTitle || nextTitle === conversation.title) return;
    await db.Conversation.update(conversation.id, { title: nextTitle });
    setItems((prev) => prev.map((c) => (c.id === conversation.id ? { ...c, title: nextTitle } : c)));
    refreshConversations();
  }

  async function remove(conversation) {
    const msgPage = await db.Message.filter({ conversation_id: conversation.id }, { sort: "created_date", limit: 200 }).catch(
      () => ({ items: [] }),
    );
    const savedMessages = msgPage.items ?? [];
    await db.Message.deleteMany({ conversation_id: conversation.id }).catch(() => null);
    await db.Conversation.delete(conversation.id);
    setItems((prev) => prev.filter((c) => c.id !== conversation.id));
    refreshConversations();
    toast("Chat deleted", {
      action: {
        label: "Undo",
        onClick: async () => {
          const { id: _oldId, created_date: _cd, updated_date: _ud, ...rest } = conversation;
          const restored = await db.Conversation.create(rest);
          if (savedMessages.length) {
            await db.Message.bulkCreate(
              savedMessages.map(({ id: _mId, created_date: _mcd, updated_date: _mud, ...mRest }) => ({
                ...mRest,
                conversation_id: restored.id,
              })),
            );
          }
          await load();
          refreshConversations();
          navigate({ to: "/app", search: { c: restored.id } });
        },
      },
    });
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mono-label">Your conversations</p>
          <h1 className="mt-2 font-heading text-[28px] font-bold tracking-[-0.035em] text-ink sm:text-[34px]">
            Chat <span className="text-gradient">history.</span>
          </h1>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" strokeWidth={1.75} aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search history"
            aria-label="Search chat history"
            className="w-full rounded-xl border border-line bg-surface py-2 pl-8 pr-3 text-[12.5px] text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-1/25"
          />
        </div>
      </div>

      {loading ? (
        <div className="mt-6 space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-2xl bg-surface-2" />
          ))}
        </div>
      ) : grouped.length === 0 ? (
        <div className="panel mt-6 p-8 text-center">
          <p className="text-[13.5px] text-ink-soft">No chats found.</p>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {grouped.map((group) => (
            <section key={group.label}>
              <p className="mono-label mb-2">{group.label}</p>
              <ul className="panel divide-y divide-line">
                {group.items.map((c) => (
                  <li key={c.id} className="flex items-center gap-3 px-4 py-3">
                    <MessageSquare className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.75} aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      {renamingId === c.id ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            submitRename(c);
                          }}
                        >
                          <input
                            value={draftTitle}
                            onChange={(e) => setDraftTitle(e.target.value)}
                            onBlur={() => submitRename(c)}
                            onKeyDown={(e) => {
                              if (e.key === "Escape") setRenamingId(null);
                            }}
                            autoFocus
                            aria-label="Rename chat"
                            className="w-full rounded-lg border border-brand-1/40 bg-surface px-2 py-1 text-[13px] text-ink focus:outline-none"
                          />
                        </form>
                      ) : (
                        <Link
                          to="/app"
                          search={{ c: c.id }}
                          className="block truncate text-[13.5px] font-medium text-ink hover:text-brandink"
                        >
                          {c.title}
                        </Link>
                      )}
                      <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                        {getLens(c.persona).name}
                        {c.pinned ? " · Pinned" : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setDraftTitle(c.title || "");
                          setRenamingId(c.id);
                        }}
                        aria-label={`Rename ${c.title}`}
                        className="rounded-lg p-1.5 text-ink-muted transition hover:bg-surface-2 hover:text-ink"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(c)}
                        aria-label={c.bookmarked ? `Remove bookmark for ${c.title}` : `Bookmark ${c.title}`}
                        className="rounded-lg p-1.5 text-ink-muted transition hover:bg-surface-2 hover:text-brandink"
                      >
                        <Star className={c.bookmarked ? "h-3.5 w-3.5 fill-brand-1 text-brand-1" : "h-3.5 w-3.5"} />
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePin(c)}
                        aria-label={c.pinned ? `Unpin ${c.title}` : `Pin ${c.title}`}
                        className="rounded-lg p-1.5 text-ink-muted transition hover:bg-surface-2 hover:text-brandink"
                      >
                        {c.pinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(c)}
                        aria-label={`Delete ${c.title}`}
                        className="rounded-lg p-1.5 text-ink-muted transition hover:bg-surface-2 hover:text-danger"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

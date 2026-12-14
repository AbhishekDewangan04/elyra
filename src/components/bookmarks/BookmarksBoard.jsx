import { db } from "@/lib/db";
import { Link } from "@tanstack/react-router";
import { Bookmark, Check, Loader2, MessageSquare, Star, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { refreshConversations } from "@/lib/appEvents";
import { getLens } from "@/lib/lenses";
import { cn } from "@/lib/utils";

export default function BookmarksBoard() {
  const [bookmarks, setBookmarks] = useState([]);
  const [chats, setChats] = useState([]);
  const [titles, setTitles] = useState({});
  const [loading, setLoading] = useState(true);
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState("");
  const [tab, setTab] = useState("messages");

  async function load() {
    try {
      const [bookmarkPage, conversationPage] = await Promise.all([
        db.Bookmark.list({ sort: "-created_date", limit: 100 }),
        db.Conversation.list({ sort: "-updated_date", limit: 200 }),
      ]);
      const items = bookmarkPage.items ?? [];
      const conversations = (conversationPage.items ?? []).filter((item) => !item.incognito);
      setBookmarks(items);
      setChats(conversations.filter((item) => item.bookmarked));
      setTitles(Object.fromEntries(conversations.map((item) => [item.id, item.title])));
      setDrafts(Object.fromEntries(items.map((item) => [item.id, item.note ?? ""])));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load().catch(() => setLoading(false));
  }, []);

  async function saveNote(bookmark) {
    setSavingId(bookmark.id);
    try {
      await db.Bookmark.update(bookmark.id, { note: drafts[bookmark.id] ?? "" });
      toast("Note saved");
    } catch {
      toast("Couldn't save that note");
    } finally {
      setSavingId("");
    }
  }

  async function remove(bookmark) {
    setBookmarks((prev) => prev.filter((item) => item.id !== bookmark.id));
    try {
      await db.Bookmark.delete(bookmark.id);
      toast("Bookmark removed", {
        action: {
          label: "Undo",
          onClick: async () => {
            const record = await db.Bookmark.create({
              message_id: bookmark.message_id,
              conversation_id: bookmark.conversation_id ?? "",
              excerpt: bookmark.excerpt ?? "",
              note: bookmark.note ?? "",
            });
            setBookmarks((prev) => [record, ...prev]);
          },
        },
      });
    } catch {
      toast("Couldn't remove that bookmark");
    }
  }

  async function unbookmarkChat(chat) {
    setChats((prev) => prev.filter((item) => item.id !== chat.id));
    try {
      await db.Conversation.update(chat.id, { bookmarked: false });
      refreshConversations();
      toast("Chat bookmark removed", {
        action: {
          label: "Undo",
          onClick: async () => {
            await db.Conversation.update(chat.id, { bookmarked: true });
            setChats((prev) => [chat, ...prev]);
            refreshConversations();
          },
        },
      });
    } catch {
      setChats((prev) => [chat, ...prev]);
      toast("Couldn't update bookmark");
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <p className="mono-label">Kept for later</p>
      <h1 className="mt-2 font-heading text-[28px] font-bold tracking-[-0.035em] text-ink sm:text-[34px]">
        Bookmarks<span className="text-gradient">.</span>
      </h1>
      <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-ink-soft">
        Star any reply or full chat and it lands here for quick access.
      </p>

      <div className="mt-5 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setTab("messages")}
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition",
            tab === "messages"
              ? "border-brand-1/40 bg-lavender text-brandink"
              : "border-line text-ink-soft hover:text-ink",
          )}
        >
          Messages ({bookmarks.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("chats")}
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition",
            tab === "chats"
              ? "border-brand-1/40 bg-lavender text-brandink"
              : "border-line text-ink-soft hover:text-ink",
          )}
        >
          Chats ({chats.length})
        </button>
      </div>

      {loading ? (
        <div className="mt-6 space-y-2">
          {[0, 1, 2].map((index) => (
            <div key={index} className="h-28 animate-pulse rounded-2xl bg-surface-2" />
          ))}
        </div>
      ) : tab === "chats" ? (
        chats.length === 0 ? (
          <div className="panel mt-6 p-8 text-center">
            <Star className="mx-auto h-5 w-5 text-ink-muted" strokeWidth={1.75} />
            <p className="mt-2 text-[13.5px] text-ink-soft">No bookmarked chats yet.</p>
            <p className="mt-1 text-[12.5px] text-ink-muted">Tap Bookmark in any chat header or History menu.</p>
            <Link
              to="/app"
              className="btn-gradient mt-4 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-semibold"
            >
              Open chat
            </Link>
          </div>
        ) : (
          <ul className="mt-6 animate-rise space-y-2.5">
            {chats.map((chat) => (
              <li key={chat.id} className="panel flex items-center gap-3 p-4">
                <Star className="h-4 w-4 shrink-0 fill-brand-1 text-brand-1" strokeWidth={1.75} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <Link
                    to="/app"
                    search={{ c: chat.id }}
                    className="block truncate text-[13.5px] font-medium text-ink hover:text-brandink"
                  >
                    {chat.title || "Untitled chat"}
                  </Link>
                  <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                    {getLens(chat.persona).name}
                  </p>
                </div>
                <Link
                  to="/app"
                  search={{ c: chat.id }}
                  className="rounded-full border border-line px-3 py-1.5 text-[12px] text-ink-soft transition hover:text-ink"
                >
                  Open chat
                </Link>
                <button
                  type="button"
                  onClick={() => unbookmarkChat(chat)}
                  aria-label="Remove chat bookmark"
                  className="rounded-lg p-1.5 text-ink-muted transition hover:bg-surface-2 hover:text-danger"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </li>
            ))}
          </ul>
        )
      ) : bookmarks.length === 0 ? (
        <div className="panel mt-6 p-8 text-center">
          <Bookmark className="mx-auto h-5 w-5 text-ink-muted" strokeWidth={1.75} />
          <p className="mt-2 text-[13.5px] text-ink-soft">Nothing saved yet.</p>
          <p className="mt-1 text-[12.5px] text-ink-muted">Tap the star under any answer in a chat.</p>
          <Link
            to="/app"
            className="btn-gradient mt-4 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-semibold"
          >
            Open chat
          </Link>
        </div>
      ) : (
        <ul className="mt-6 animate-rise space-y-2.5">
          {bookmarks.map((bookmark) => (
            <li key={bookmark.id} className="panel p-4">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.75} aria-hidden="true" />
                <span className="truncate text-[12px] text-ink-muted">
                  {titles[bookmark.conversation_id] ?? "Saved message"}
                </span>
                <button
                  type="button"
                  onClick={() => remove(bookmark)}
                  aria-label="Remove bookmark"
                  className="ml-auto text-ink-muted transition hover:text-danger"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </div>

              <p className="mt-2 whitespace-pre-wrap text-[13.5px] leading-relaxed text-ink">{bookmark.excerpt}</p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <input
                  value={drafts[bookmark.id] ?? ""}
                  onChange={(event) => setDrafts({ ...drafts, [bookmark.id]: event.target.value })}
                  placeholder="Add a note…"
                  aria-label="Bookmark note"
                  className="min-w-0 flex-1 rounded-lg border border-line bg-surface-2/50 px-2.5 py-1.5 text-[12.5px] text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-1/25"
                />
                <button
                  type="button"
                  onClick={() => saveNote(bookmark)}
                  disabled={savingId === bookmark.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[12px] text-ink-soft transition hover:text-ink disabled:opacity-60"
                >
                  {savingId === bookmark.id ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Check className="h-3 w-3" strokeWidth={2} />
                  )}
                  Save note
                </button>
                {bookmark.conversation_id && (
                  <Link
                    to="/app"
                    search={{ c: bookmark.conversation_id }}
                    className="rounded-full border border-line px-3 py-1.5 text-[12px] text-ink-soft transition hover:text-ink"
                  >
                    Open chat
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

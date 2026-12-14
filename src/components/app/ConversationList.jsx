import { Link, useNavigate } from "@tanstack/react-router";
import { FolderInput, MessageSquare, MoreHorizontal, Pencil, Pin, PinOff, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { refreshConversations } from "@/lib/appEvents";
import { db } from "@/lib/db";
import { cn } from "@/lib/utils";

export default function ConversationList({ title, items, folders = [], activeId, collapsed }) {
  const navigate = useNavigate();
  const [renamingId, setRenamingId] = useState(null);
  const [draftTitle, setDraftTitle] = useState("");

  if (!items.length) return null;

  async function togglePin(conversation) {
    const next = !conversation.pinned;
    await db.Conversation.update(conversation.id, { pinned: next });
    refreshConversations();
    toast(next ? "Pinned" : "Unpinned", {
      action: {
        label: "Undo",
        onClick: async () => {
          await db.Conversation.update(conversation.id, { pinned: !next });
          refreshConversations();
        },
      },
    });
  }

  async function submitRename(conversation) {
    const nextTitle = draftTitle.trim();
    setRenamingId(null);
    if (!nextTitle || nextTitle === conversation.title) return;
    await db.Conversation.update(conversation.id, { title: nextTitle });
    refreshConversations();
  }

  async function toggleBookmark(conversation) {
    const next = !conversation.bookmarked;
    await db.Conversation.update(conversation.id, { bookmarked: next });
    refreshConversations();
    toast(next ? "Chat bookmarked" : "Removed from bookmarks");
  }

  async function moveToFolder(conversation, folderId) {
    await db.Conversation.update(conversation.id, { folder_id: folderId || "" });
    refreshConversations();
    toast(folderId ? "Moved to folder" : "Removed from folder");
  }

  async function remove(conversation) {
    const msgPage = await db.Message.filter({ conversation_id: conversation.id }, { sort: "created_date", limit: 200 }).catch(
      () => ({ items: [] }),
    );
    const savedMessages = msgPage.items ?? [];
    await db.Message.deleteMany({ conversation_id: conversation.id }).catch(() => null);
    await db.Conversation.delete(conversation.id);
    refreshConversations();
    if (activeId === conversation.id) {
      navigate({ to: "/app", search: { new: "1" }, replace: true });
    }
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
          refreshConversations();
          navigate({ to: "/app", search: { c: restored.id }, replace: true });
        },
      },
    });
  }

  return (
    <div className="mt-5">
      {!collapsed && <p className="mono-label px-2">{title}</p>}
      <ul className="mt-2 space-y-0.5">
        {items.map((conversation) => (
          <li
            key={conversation.id}
            draggable
            onDragStart={(event) => event.dataTransfer.setData("text/plain", conversation.id)}
            className="group flex items-center gap-1"
          >
            {renamingId === conversation.id && !collapsed ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitRename(conversation);
                }}
                className="flex-1 px-1"
              >
                <input
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  onBlur={() => submitRename(conversation)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setRenamingId(null);
                  }}
                  autoFocus
                  aria-label="Rename chat"
                  className="w-full rounded-lg border border-brand-1/40 bg-surface px-2 py-1.5 text-[12.5px] text-ink focus:outline-none"
                />
              </form>
            ) : (
              <Link
                to="/app"
                search={{ c: conversation.id }}
                title={conversation.title}
                className={cn(
                  "flex min-w-0 flex-1 items-center gap-2 rounded-xl px-2.5 py-2 text-[13px] transition",
                  activeId === conversation.id
                    ? "bg-lavender font-medium text-brandink"
                    : "text-ink-soft hover:bg-surface-2 hover:text-ink",
                  collapsed && "justify-center px-0",
                )}
              >
                <MessageSquare className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                {!collapsed && <span className="truncate">{conversation.title}</span>}
              </Link>
            )}

            {!collapsed && renamingId !== conversation.id && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label={`Actions for ${conversation.title}`}
                    className="rounded-md p-1 text-ink-muted opacity-0 transition hover:bg-surface-2 hover:text-ink group-hover:opacity-100 focus-visible:opacity-100"
                  >
                    <MoreHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  <DropdownMenuItem
                    onClick={() => {
                      setDraftTitle(conversation.title || "");
                      setRenamingId(conversation.id);
                    }}
                  >
                    <Pencil className="mr-2 h-3.5 w-3.5" /> Rename
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => toggleBookmark(conversation)}>
                    <Star className={conversation.bookmarked ? "mr-2 h-3.5 w-3.5 fill-brand-1 text-brand-1" : "mr-2 h-3.5 w-3.5"} />
                    {conversation.bookmarked ? "Remove bookmark" : "Bookmark chat"}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => togglePin(conversation)}>
                    {conversation.pinned ? (
                      <>
                        <PinOff className="mr-2 h-3.5 w-3.5" /> Unpin
                      </>
                    ) : (
                      <>
                        <Pin className="mr-2 h-3.5 w-3.5" /> Pin
                      </>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <FolderInput className="mr-2 h-3.5 w-3.5" /> Move to folder
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent>
                      <DropdownMenuItem onClick={() => moveToFolder(conversation, "")}>No folder</DropdownMenuItem>
                      {folders.map((folder) => (
                        <DropdownMenuItem key={folder.id} onClick={() => moveToFolder(conversation, folder.id)}>
                          {folder.name}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-danger focus:text-danger" onClick={() => remove(conversation)}>
                    <Trash2 className="mr-2 h-3.5 w-3.5" /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

import { db } from "@/lib/db";
import { Folder as FolderIcon, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const COLORS = {
  violet: "bg-brand-1",
  pink: "bg-brand-3",
  blue: "bg-info",
  green: "bg-success",
  amber: "bg-warning",
  gray: "bg-ink-muted",
};

export default function Folders({ conversations, collapsed, onChanged }) {
  const [folders, setFolders] = useState([]);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [color, setColor] = useState("violet");
  const [over, setOver] = useState("");
  const [open, setOpen] = useState("");

  async function load() {
    const page = await db.Folder.list({ sort: "created_date", limit: 30 });
    setFolders(page.items ?? []);
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  async function create(event) {
    event.preventDefault();
    if (!name.trim()) return;
    try {
      await db.Folder.create({ name: name.trim().slice(0, 40), color });
      setName("");
      setAdding(false);
      await load();
    } catch {
      setAdding(false);
    }
  }

  async function drop(event, folder) {
    event.preventDefault();
    setOver("");
    const id = event.dataTransfer.getData("text/plain");
    if (!id) return;
    await db.Conversation.update(id, { folder_id: folder.id }).catch(() => {});
    onChanged?.();
  }

  async function remove(folder) {
    await db.Folder.delete(folder.id).catch(() => {});
    setFolders((prev) => prev.filter((item) => item.id !== folder.id));
    onChanged?.();
  }

  if (collapsed) return null;

  return (
    <div className="mt-4">
      <div className="flex items-center gap-2 px-2">
        <p className="mono-label">Folders</p>
        <button
          type="button"
          onClick={() => setAdding((value) => !value)}
          aria-label="New folder"
          className="ml-auto text-ink-muted transition hover:text-ink"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
      </div>

      {adding && (
        <form onSubmit={create} className="mt-1.5 rounded-xl border border-line bg-surface p-2">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Folder name"
            aria-label="Folder name"
            autoFocus
            className="w-full rounded-lg border border-line bg-surface-2/60 px-2 py-1.5 text-[12px] text-ink placeholder:text-ink-muted focus:outline-none"
          />
          <div className="mt-1.5 flex items-center gap-1">
            {Object.keys(COLORS).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setColor(key)}
                aria-label={`${key} folder`}
                aria-pressed={color === key}
                className={cn(
                  "h-3.5 w-3.5 rounded-full ring-offset-1 ring-offset-surface",
                  COLORS[key],
                  color === key && "ring-2 ring-ink/40",
                )}
              />
            ))}
            <button type="submit" className="ml-auto rounded-full bg-lavender px-2 py-0.5 text-[11px] font-semibold text-brandink">
              Add
            </button>
          </div>
        </form>
      )}

      <ul className="mt-1.5 space-y-0.5">
        {folders.map((folder) => {
          const inside = conversations.filter((conversation) => conversation.folder_id === folder.id);
          return (
            <li key={folder.id}>
              <div
                onDragOver={(event) => {
                  event.preventDefault();
                  setOver(folder.id);
                }}
                onDragLeave={() => setOver("")}
                onDrop={(event) => drop(event, folder)}
                className={cn(
                  "group flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-[12.5px] transition",
                  over === folder.id ? "bg-lavender ring-1 ring-brand-1/40" : "hover:bg-surface-2",
                )}
              >
                <button
                  type="button"
                  onClick={() => setOpen(open === folder.id ? "" : folder.id)}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left text-ink-soft hover:text-ink"
                >
                  <span className={cn("h-2 w-2 shrink-0 rounded-full", COLORS[folder.color] ?? COLORS.violet)} />
                  <span className="truncate">{folder.name}</span>
                  <span className="ml-auto font-mono text-[9.5px] text-ink-muted">{inside.length}</span>
                </button>
                <button
                  type="button"
                  onClick={() => remove(folder)}
                  aria-label={`Delete ${folder.name} folder`}
                  className="text-ink-muted opacity-0 transition hover:text-danger group-hover:opacity-100"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
              {open === folder.id && inside.length > 0 && (
                <ul className="ml-4 mt-0.5 space-y-0.5 border-l border-line pl-2">
                  {inside.map((conversation) => (
                    <li key={conversation.id} className="truncate px-1.5 py-1 text-[12px] text-ink-muted">
                      {conversation.title}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
        {folders.length === 0 && !adding && (
          <li className="flex items-center gap-1.5 px-2.5 py-1 text-[11.5px] text-ink-muted">
            <FolderIcon className="h-3 w-3" strokeWidth={1.75} />
            Drag a chat here to group it.
          </li>
        )}
      </ul>
    </div>
  );
}
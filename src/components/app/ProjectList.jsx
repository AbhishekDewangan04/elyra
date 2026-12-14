import { db } from "@/lib/db";
import { Link } from "@tanstack/react-router";
import { FolderPlus, Folder } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export default function ProjectList({ projects, collapsed, onChanged }) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");

  async function create(event) {
    event.preventDefault();
    if (!name.trim()) return;
    await db.Project.create({ name: name.trim(), instructions: "" });
    setName("");
    setAdding(false);
    onChanged?.();
  }

  return (
    <div className="mt-5">
      {!collapsed && (
        <div className="flex items-center justify-between px-2">
          <p className="mono-label">Projects</p>
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            aria-label="New project"
            className="text-ink-muted transition hover:text-brandink"
          >
            <FolderPlus className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        </div>
      )}

      {adding && !collapsed && (
        <form onSubmit={create} className="mt-2 px-1">
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => setAdding(false)}
            placeholder="Project name"
            className="w-full rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[12.5px] text-ink outline-none focus:ring-2 focus:ring-brand-1/25"
          />
        </form>
      )}

      <ul className="mt-2 space-y-0.5">
        {projects.map((project) => (
          <li key={project.id}>
            <Link
              to="/app"
              search={{ project: project.id }}
              title={project.name}
              className={cn(
                "flex items-center gap-2 rounded-xl px-2.5 py-2 text-[13px] text-ink-soft transition hover:bg-surface-2 hover:text-ink",
                collapsed && "justify-center px-0",
              )}
            >
              <Folder className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              {!collapsed && <span className="truncate">{project.name}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
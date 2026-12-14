import { db } from "@/lib/db";
import { Plus, Tag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { refreshConversations } from "@/lib/appEvents";

export default function ConversationTags({ conversation }) {
  const [tags, setTags] = useState(conversation?.tags ?? []);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTags(conversation?.tags ?? []);
    setDraft("");
  }, [conversation?.id, conversation?.tags]);

  if (!conversation?.id) return null;

  async function save(next) {
    setTags(next);
    setSaving(true);
    try {
      await db.Conversation.update(conversation.id, { tags: next });
      refreshConversations();
    } finally {
      setSaving(false);
    }
  }

  function add(event) {
    event.preventDefault();
    const tag = draft.trim().toLowerCase().replace(/\s+/g, "-").slice(0, 24);
    if (!tag || tags.includes(tag)) {
      setDraft("");
      return;
    }
    save([...tags, tag]);
    setDraft("");
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Tag className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.75} aria-hidden="true" />
      {tags.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-2 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-soft"
        >
          {tag}
          <button
            type="button"
            onClick={() => save(tags.filter((item) => item !== tag))}
            aria-label={`Remove tag ${tag}`}
            className="text-ink-muted hover:text-danger"
          >
            <X className="h-2.5 w-2.5" />
          </button>
        </span>
      ))}
      <form onSubmit={add} className="inline-flex items-center gap-1">
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Add tag"
          aria-label="Add a tag to this chat"
          className="w-20 rounded-full border border-dashed border-line bg-transparent px-2 py-0.5 text-[11px] text-ink placeholder:text-ink-muted focus:w-28 focus:outline-none"
        />
        <button
          type="submit"
          disabled={saving || !draft.trim()}
          aria-label="Save tag"
          className="inline-flex h-4 w-4 items-center justify-center rounded-full text-ink-muted transition hover:text-brandink disabled:opacity-40"
        >
          <Plus className="h-3 w-3" strokeWidth={2} />
        </button>
      </form>
    </div>
  );
}
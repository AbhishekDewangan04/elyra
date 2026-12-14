import { db } from "@/lib/db";
import { useNavigate } from "@tanstack/react-router";
import { Check, Copy, Download, Loader2, MessageSquarePlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { refreshConversations } from "@/lib/appEvents";
import { copyText, downloadMarkdown, downloadPdf, downloadWord } from "@/lib/export";

export default function ToolResultActions({ title, markdown }) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40) || "elyra";

  async function copy() {
    await copyText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  async function saveToChat() {
    setSaving(true);
    try {
      const conversation = await db.Conversation.create({ title: title.slice(0, 60), persona: "general" });
      await db.Message.create({
        conversation_id: conversation.id,
        role: "assistant",
        content: markdown,
      });
      refreshConversations();
      toast("Saved to chat", { description: title });
      navigate({ to: "/app", search: { c: conversation.id } });
    } catch {
      toast("Couldn't save that", { description: "Try again in a moment." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-line pt-3">
      <button
        type="button"
        onClick={copy}
        className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[12px] text-ink-soft transition hover:text-ink"
      >
        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />}
        {copied ? "Copied" : "Copy"}
      </button>
      <button
        type="button"
        onClick={saveToChat}
        disabled={saving}
        className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[12px] text-ink-soft transition hover:text-ink disabled:opacity-60"
      >
        {saving ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <MessageSquarePlus className="h-3.5 w-3.5" strokeWidth={1.75} />
        )}
        Save to chat
      </button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[12px] text-ink-soft transition hover:text-ink"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
            Export
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="rounded-xl border-line bg-surface">
          <DropdownMenuItem onClick={() => downloadMarkdown(`${slug}.md`, markdown)}>Markdown (.md)</DropdownMenuItem>
          <DropdownMenuItem onClick={() => downloadPdf(`${slug}.pdf`, markdown)}>PDF</DropdownMenuItem>
          <DropdownMenuItem onClick={() => downloadWord(`${slug}.doc`, markdown)}>Word (.doc)</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
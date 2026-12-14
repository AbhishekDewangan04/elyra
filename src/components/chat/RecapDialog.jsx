import { useServerFn } from "@tanstack/react-start";
import { ListChecks, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import { useNavigate } from "@tanstack/react-router";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ErrorBlock, LoadingBlock } from "@/components/common/States";
import { makeActionItems, recapChat } from "@/lib/server-fns";

export default function RecapDialog({ open, onOpenChange, conversationId }) {
  const recap = useServerFn(recapChat);
  const makeTasks = useServerFn(makeActionItems);
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  async function load() {
    if (!conversationId) return;
    setBusy(true);
    setFailed(false);
    try {
      const res = await recap({ data: { conversationId } });
      setText(res.text);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (open) load();
  }, [open, conversationId]);

  async function saveTasks() {
    setSaving(true);
    try {
      const res = await makeTasks({ data: { conversationId } });
      const count = res.tasks?.length ?? 0;
      if (!count) {
        toast("No clear next steps in this chat");
        return;
      }
      toast(`${count} task${count === 1 ? "" : "s"} saved`, {
        action: { label: "Open tasks", onClick: () => navigate({ to: "/app/tasks" }) },
      });
      onOpenChange(false);
    } catch {
      toast("Couldn't save those tasks");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-2xl border-line bg-surface">
        <DialogTitle className="font-heading text-[16px] font-semibold text-ink">Recap this chat</DialogTitle>
        <DialogDescription className="text-[12.5px] text-ink-muted">Five lines and the next steps.</DialogDescription>
        <div className="mt-2 max-h-[50vh] overflow-y-auto">
          {busy && <LoadingBlock rows={4} />}
          {failed && !busy && (
            <ErrorBlock title="Couldn't write the recap" body="The chat may be too short, or the connection dropped." onRetry={load} />
          )}
          {!busy && !failed && text && (
            <div className="chat-md">
              <ReactMarkdown>{text}</ReactMarkdown>
            </div>
          )}
        </div>
        {!busy && !failed && text && (
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={saveTasks}
              disabled={saving}
              className="press inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-[12.5px] font-semibold text-ink transition hover:border-brand-1/40 disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ListChecks className="h-3.5 w-3.5" strokeWidth={1.75} />}
              Save next steps as tasks
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
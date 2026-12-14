import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Loader2, Paperclip, Sparkles, X } from "lucide-react";
import { useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import DecisionResult from "@/components/tools/DecisionResult";
import DocumentResult from "@/components/tools/DocumentResult";
import RewriteResult from "@/components/tools/RewriteResult";
import StudyResult from "@/components/tools/StudyResult";
import ToolErrorState from "@/components/tools/ToolErrorState";
import ToolResultActions from "@/components/tools/ToolResultActions";
import { readAttachment } from "@/lib/attachments";
import { runTool } from "@/lib/server-fns";
import { getTool } from "@/lib/tools";
import { cn, formatError } from "@/lib/utils";

const MAX_TEXT_CHARS = 200000;
const TONES = ["Warm", "Direct", "Formal", "Friendly"];
const CHANNELS = ["Email", "WhatsApp", "Slack", "LinkedIn"];

const PROMPTS = {
  document: "Anything specific to look for? Optional.",
  rewrite: "Paste the message you want to rewrite…",
  study: "Paste your notes or a topic you're studying…",
  career: "Paste your resume, the role and the company…",
  money: "Describe the bill, EMI, tax question or budget…",
  decision: "Describe the decision, the options and what matters…",
};

export default function ToolRunner({ toolId }) {
  const tool = getTool(toolId);
  const run = useServerFn(runTool);
  const fileRef = useRef(null);
  const [text, setText] = useState("");
  const [tone, setTone] = useState("Warm");
  const [channel, setChannel] = useState("Email");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  if (!tool) {
    return (
      <div className="mx-auto max-w-2xl p-6">
        <p className="text-[14px] text-ink-soft">That tool doesn't exist.</p>
        <Link to="/app/tools" className="mt-3 inline-block text-[13px] font-semibold text-brandink">
          Back to tools
        </Link>
      </div>
    );
  }

  async function handlePickedFile(picked) {
    if (!picked) return;
    setUploading(true);
    setError("");
    try {
      const att = await readAttachment(picked);
      setFile(att);
    } catch (err) {
      const msg = formatError(err, err?.message || "Failed to read file.");
      toast("Couldn't attach file", { description: msg });
      setError(msg);
    } finally {
      setUploading(false);
    }
  }

  async function pickFile(event) {
    const picked = event.target.files?.[0];
    await handlePickedFile(picked);
    event.target.value = "";
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);
    const dropped = event.dataTransfer?.files?.[0];
    if (dropped) handlePickedFile(dropped);
  }

  async function executeTool() {
    if (tool.id === "document" && !file && !text.trim()) {
      setError("Add a document or paste text first.");
      return;
    }
    if (tool.id !== "document" && !text.trim() && !file) {
      setError("Add some text or attach a file first.");
      return;
    }
    let finalText = text.trim();
    if (finalText.length > MAX_TEXT_CHARS) {
      finalText = finalText.slice(0, MAX_TEXT_CHARS);
      toast("Input exceeded 200,000 characters and was truncated.");
    }
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const res = await run({
        data: {
          tool: tool.id,
          text: finalText || undefined,
          tone: tool.id === "rewrite" ? tone : undefined,
          channel: tool.id === "rewrite" ? channel : undefined,
          attachment: file || undefined,
        },
      });
      if (res?.slowDown) {
        setError("Let's take a short breather — try again in a minute.");
        return;
      }
      setResult(res ?? null);
    } catch (err) {
      setError(formatError(err, "That didn't go through. Try again, or shorten the input."));
    } finally {
      setBusy(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    executeTool();
  }

  function renderResult() {
    if (!result) return null;
    if (result.kind === "text") {
      const safeText = typeof result.text === "string" ? result.text : "";
      if (!safeText.trim()) {
        return <ToolErrorState message={`${tool.name} returned an empty reply. Please try again.`} onRetry={executeTool} />;
      }
      return (
        <div className="panel p-5">
          <div className="chat-md">
            <ReactMarkdown>{safeText}</ReactMarkdown>
          </div>
          <ToolResultActions title={tool.name} markdown={safeText} />
        </div>
      );
    }
    if (tool.id === "document") {
      return <DocumentResult data={result.data} onRetry={executeTool} />;
    }
    if (tool.id === "rewrite") {
      return <RewriteResult data={result.data} onRetry={executeTool} />;
    }
    if (tool.id === "study") {
      return <StudyResult data={result.data} onRetry={executeTool} />;
    }
    if (tool.id === "decision") {
      return <DecisionResult data={result.data} onRetry={executeTool} />;
    }
    return null;
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <Link
        to="/app/tools"
        className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-muted transition hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All tools
      </Link>

      <h1 className="mt-4 font-heading text-[26px] font-bold tracking-[-0.03em] text-ink sm:text-[32px]">
        {tool.name}
      </h1>
      <p className="mt-1.5 text-[14px] leading-relaxed text-ink-soft">{tool.blurb}</p>

      <form
        onSubmit={submit}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "panel mt-6 p-4 transition",
          dragging && "border-brand-1/60 ring-2 ring-brand-1/20",
        )}
      >
        <input
          ref={fileRef}
          id="tool-upload"
          type="file"
          accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,.txt,.csv,.md,.json"
          onChange={pickFile}
          className="hidden"
        />

        {tool.id === "document" && (
          <div className="mb-3">
            {file ? (
              <div className="flex items-center gap-2 rounded-xl border border-line bg-surface-2 px-3 py-2.5 text-[13px] text-ink-soft">
                <Paperclip className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span className="truncate">{file.name}</span>
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  aria-label="Remove document"
                  className="ml-auto text-ink-muted hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <label
                htmlFor="tool-upload"
                className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-line bg-surface-2/50 px-4 py-8 text-center transition hover:border-brand-1/40"
              >
                {uploading ? (
                  <Loader2 className="h-5 w-5 animate-spin text-ink-muted" />
                ) : (
                  <Paperclip className="h-5 w-5 text-ink-muted" strokeWidth={1.75} />
                )}
                <span className="text-[13px] font-medium text-ink">Drop a PDF, image, or text file</span>
                <span className="text-[12px] text-ink-muted">or click to choose a file (max 10MB)</span>
              </label>
            )}
          </div>
        )}

        {tool.id !== "document" && file && (
          <div className="mb-3 flex items-center gap-2 rounded-xl border border-line bg-surface-2 px-3 py-2 text-[12.5px] text-ink-soft">
            <Paperclip className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="truncate">{file.name}</span>
            <button
              type="button"
              onClick={() => setFile(null)}
              aria-label="Remove attachment"
              className="ml-auto text-ink-muted hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {tool.id === "rewrite" && (
          <div className="mb-2 flex flex-wrap gap-2">
            <select
              aria-label="Tone"
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="rounded-full border border-line bg-surface px-3 py-1.5 text-[12px] text-ink-soft"
            >
              {TONES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <select
              aria-label="Channel"
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
              className="rounded-full border border-line bg-surface px-3 py-1.5 text-[12px] text-ink-soft"
            >
              {CHANNELS.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
        )}

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={tool.id === "document" ? 2 : 6}
          placeholder={PROMPTS[tool.id]}
          aria-label={tool.name}
          className="w-full resize-none rounded-xl border border-line bg-surface-2/50 px-3 py-2.5 text-[13.5px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-1/25"
        />

        {error && (
          <div className="mt-2 flex items-center gap-2 rounded-lg bg-danger/10 px-3 py-2" role="alert">
            <p className="text-[12.5px] text-danger">{error}</p>
            {(text.trim() || file) && (
              <button
                type="button"
                onClick={executeTool}
                disabled={busy}
                className="ml-auto shrink-0 rounded-full border border-danger/40 px-2.5 py-1 text-[11.5px] font-semibold text-danger disabled:opacity-60"
              >
                Retry
              </button>
            )}
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="submit"
            disabled={busy}
            className="btn-gradient inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold disabled:opacity-70"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" strokeWidth={1.75} />}
            {busy ? "Working…" : tool.action}
          </button>

          {tool.id !== "document" && (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-[12.5px] font-medium text-ink-soft transition hover:text-ink disabled:opacity-60"
            >
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Paperclip className="h-3.5 w-3.5" />}
              Attach file
            </button>
          )}
        </div>
      </form>

      {busy && (
        <div className="mt-4 space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-surface-2" />
          ))}
        </div>
      )}

      <div className="mt-4">{renderResult()}</div>
    </div>
  );
}

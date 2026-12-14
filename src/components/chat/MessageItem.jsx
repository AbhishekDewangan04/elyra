import {
  Check,
  Copy,
  GitBranch,
  ListChecks,
  Maximize2,
  RefreshCw,
  ShieldQuestion,
  Star,
  ThumbsUp,
  Volume2,
} from "lucide-react";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import ConfidenceChip from "@/components/chat/ConfidenceChip";
import FeedbackPicker from "@/components/chat/FeedbackPicker";
import { cn } from "@/lib/utils";

function ActionButton({ icon: Icon, label, onClick, active, filled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-pressed={active}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11.5px] transition hover:bg-surface-2 hover:text-ink",
        active ? "text-brandink" : "text-ink-muted",
      )}
    >
      <Icon
        className={cn("h-3.5 w-3.5", filled && "fill-current")}
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

export default function MessageItem({
  message,
  revealed,
  isLast,
  bookmarked,
  onBookmark,
  onFeedback,
  onMakeTasks,
  onRegenerate,
  onBranch,
  onVerify,
  onCanvas,
  onSpeak,
}) {
  const [copied, setCopied] = useState(false);
  const text = revealed ?? message.content;
  const isUser = message.role === "user";

  async function copy() {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-lavender px-4 py-2.5 text-[14.5px] leading-relaxed text-brandink">
          {text}
        </div>
      </div>
    );
  }

  return (
    <div className="group flex items-start gap-3">
      <span
        aria-hidden="true"
        className="mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-1 via-brand-2 to-brand-3 text-[11px] font-bold text-white"
      >
        E
      </span>
      <div className="min-w-0 flex-1">
        <div className="chat-md">
          <ReactMarkdown>{text}</ReactMarkdown>
        </div>
        {message.confidence && <ConfidenceChip level={message.confidence} reason={message.confidence_reason} />}
        <div className="mt-2 flex flex-wrap items-center gap-0.5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          <ActionButton icon={copied ? Check : Copy} label={copied ? "Copied" : "Copy"} onClick={copy} />
          <ActionButton
            icon={Star}
            label={bookmarked ? "Saved" : "Save"}
            active={bookmarked}
            filled={bookmarked}
            onClick={() => onBookmark(message)}
          />
          <ActionButton
            icon={ThumbsUp}
            label="Helpful"
            active={message.feedback === "up"}
            filled={message.feedback === "up"}
            onClick={() => onFeedback(message, "up")}
          />
          <FeedbackPicker
            active={message.feedback === "down" ? message.feedback_reason : ""}
            onPick={(reason) => onFeedback(message, "down", reason)}
          />
          {isLast && <ActionButton icon={RefreshCw} label="Regenerate" onClick={onRegenerate} />}
          <ActionButton icon={ShieldQuestion} label="Verify this" onClick={() => onVerify(message.content)} />
          <ActionButton icon={GitBranch} label="Branch" onClick={() => onBranch(message)} />
          <ActionButton icon={ListChecks} label="Action items" onClick={() => onMakeTasks(message)} />
          <ActionButton icon={Volume2} label="Read aloud" onClick={() => onSpeak(message.content)} />
          {text.length > 400 && (
            <ActionButton icon={Maximize2} label="Canvas" onClick={() => onCanvas(message)} />
          )}
        </div>
      </div>
    </div>
  );
}

export function TypingBubble() {
  return (
    <div className="flex items-start gap-3">
      <span
        aria-hidden="true"
        className="mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-1 via-brand-2 to-brand-3 text-[11px] font-bold text-white"
      >
        E
      </span>
      <div className="flex items-center gap-1 rounded-xl bg-surface-2/70 px-3 py-2.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-muted"
            style={{ animationDelay: `${i * 120}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
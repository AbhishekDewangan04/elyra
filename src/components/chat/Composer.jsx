import { ArrowUp, EyeOff, Layers, Loader2, Mic, MicOff, Paperclip, Scale, Users, X } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import AnswerStyle from "@/components/chat/AnswerStyle";
import ComposerModes from "@/components/chat/ComposerModes";
import SlashMenu from "@/components/chat/SlashMenu";
import { LENSES } from "@/lib/lenses";
import useCustomLenses from "@/lib/useCustomLenses";
import { readAttachment } from "@/lib/attachments";
import { cn } from "@/lib/utils";

const EXPLAIN = [
  { id: "simple", label: "Like I'm 12" },
  { id: "normal", label: "Normal" },
  { id: "expert", label: "Expert" },
];

function Toggle({ active, onClick, icon: Icon, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition",
        active
          ? "border-brand-1/40 bg-lavender text-brandink"
          : "border-line text-ink-muted hover:text-ink",
      )}
    >
      {Icon && <Icon className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />}
      {children}
    </button>
  );
}

export default function Composer({
  value,
  onChange,
  onSend,
  sending,
  lensId,
  onLensChange,
  compare,
  onCompareChange,
  incognito,
  onIncognitoChange,
  explainLevel,
  onExplainLevelChange,
  blend,
  onBlendChange,
  blendLens,
  onBlendLensChange,
  blendWeight,
  onBlendWeightChange,
  council,
  onCouncilChange,
  councilLenses,
  onCouncilLensesChange,
  style,
  onStyleChange,
}) {
  const customLenses = useCustomLenses();
  const [attachment, setAttachment] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [listening, setListening] = useState(false);
  const fileRef = useRef(null);
  const recognitionRef = useRef(null);

  const showSlash = value.startsWith("/") && !value.includes(" ");

  async function pickFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const att = await readAttachment(file);
      setAttachment(att);
    } catch (err) {
      toast("Couldn't attach file", { description: err?.message || "Failed to read file." });
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  function toggleMic() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      toast("Voice input isn't available in this browser", { description: "Chrome and Edge support dictation." });
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const recognition = new Recognition();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      onChange(value ? `${value} ${transcript}` : transcript);
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognition.start();
    recognitionRef.current = recognition;
    setListening(true);
  }

  function submit(event) {
    event?.preventDefault();
    if (sending) return;
    if (!value.trim() && !attachment) return;
    onSend({ text: value.trim(), attachment });
    setAttachment(null);
  }

  return (
    <form
      onSubmit={submit}
      className="relative rounded-[22px] border border-line bg-surface p-2.5 shadow-[0_10px_30px_rgba(60,40,160,0.08)] focus-within:border-brand-1/40 focus-within:ring-[3px] focus-within:ring-brand-1/15"
    >
      {showSlash && <SlashMenu value={value} onPick={onChange} />}

      {attachment && (
        <div className="mb-2 flex items-center gap-2 rounded-xl bg-surface-2 px-2.5 py-1.5 text-[12px] text-ink-soft">
          <Paperclip className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span className="truncate">{attachment.name}</span>
          <button
            type="button"
            onClick={() => setAttachment(null)}
            aria-label="Remove attachment"
            className="ml-auto text-ink-muted hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <ComposerModes
        lensId={lensId}
        blend={blend}
        blendLens={blendLens}
        onBlendLensChange={onBlendLensChange}
        blendWeight={blendWeight}
        onBlendWeightChange={onBlendWeightChange}
        council={council}
        councilLenses={councilLenses}
        onCouncilLensesChange={onCouncilLensesChange}
        customLenses={customLenses}
      />

      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) submit(event);
        }}
        rows={1}
        placeholder="Ask anything… or type / for commands"
        aria-label="Message Elyra"
        className="max-h-40 min-h-[44px] w-full resize-none bg-transparent px-2 py-2 text-[14.5px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
      />

      <div className="mt-1 flex flex-wrap items-center gap-1.5">
        <input
          ref={fileRef}
          type="file"
          onChange={pickFile}
          className="hidden"
          accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,.txt,.csv,.md,.json"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          aria-label="Attach a file"
          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-line text-ink-muted transition hover:text-ink"
        >
          {uploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Paperclip className="h-3.5 w-3.5" strokeWidth={1.75} />
          )}
        </button>

        <button
          type="button"
          onClick={toggleMic}
          aria-label={listening ? "Stop dictation" : "Dictate"}
          className={cn(
            "inline-flex h-7 w-7 items-center justify-center rounded-full border transition",
            listening ? "border-brand-1/40 bg-lavender text-brandink" : "border-line text-ink-muted hover:text-ink",
          )}
        >
          {listening ? (
            <MicOff className="h-3.5 w-3.5" strokeWidth={1.75} />
          ) : (
            <Mic className="h-3.5 w-3.5" strokeWidth={1.75} />
          )}
        </button>

        <select
          aria-label="Lens"
          value={lensId}
          onChange={(event) => onLensChange(event.target.value)}
          className="rounded-full border border-line bg-surface px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft focus:outline-none"
        >
          {LENSES.map((lens) => (
            <option key={lens.id} value={lens.id}>
              Lens · {lens.name}
            </option>
          ))}
          {customLenses.length > 0 && (
            <optgroup label="Custom">
              {customLenses.map((lens) => (
                <option key={lens.id} value={lens.id}>
                  Lens · {lens.name}
                </option>
              ))}
            </optgroup>
          )}
        </select>

        <Toggle active={compare} onClick={() => onCompareChange(!compare)} icon={Scale}>
          Compare
        </Toggle>
        <Toggle active={blend} onClick={() => onBlendChange(!blend)} icon={Layers}>
          Blend
        </Toggle>
        <Toggle active={council} onClick={() => onCouncilChange(!council)} icon={Users}>
          Council
        </Toggle>
        <Toggle active={incognito} onClick={() => onIncognitoChange(!incognito)} icon={EyeOff}>
          Incognito
        </Toggle>

        <select
          aria-label="Explanation level"
          value={explainLevel}
          onChange={(event) => onExplainLevelChange(event.target.value)}
          className="hidden rounded-full border border-line bg-surface px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft focus:outline-none sm:block"
        >
          {EXPLAIN.map((level) => (
            <option key={level.id} value={level.id}>
              {level.label}
            </option>
          ))}
        </select>

        <div className="ml-auto flex items-center gap-1.5">
          <AnswerStyle value={style ?? "detailed"} onChange={onStyleChange} />
          <button
            type="submit"
            disabled={sending || (!value.trim() && !attachment)}
            aria-label="Send message"
            className="press inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-brand-1 via-brand-2 to-brand-3 text-white transition disabled:opacity-40"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUp className="h-4 w-4" strokeWidth={2.4} />}
          </button>
        </div>
      </div>
    </form>
  );
}
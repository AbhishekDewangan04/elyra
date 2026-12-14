import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { copyText } from "@/lib/export";
import ToolErrorState from "@/components/tools/ToolErrorState";
import ToolResultActions from "@/components/tools/ToolResultActions";

function Variant({ variant }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await copyText(variant.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="panel flex flex-col p-4">
      <span className="mono-label text-brandink">{variant.label}</span>
      <p className="mt-2 flex-1 whitespace-pre-wrap text-[13px] leading-relaxed text-ink">{variant.text}</p>
      <button
        type="button"
        onClick={copy}
        className="mt-3 inline-flex items-center gap-1.5 self-start rounded-full border border-line px-2.5 py-1 text-[11.5px] text-ink-soft transition hover:text-ink"
      >
        {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" strokeWidth={1.75} />}
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

export default function RewriteResult({ data, variants: variantsProp, onRetry }) {
  const raw = Array.isArray(data?.variants) ? data.variants : Array.isArray(variantsProp) ? variantsProp : [];
  const variants = raw
    .filter((variant) => variant && typeof variant === "object")
    .map((variant, index) => ({
      label: String(variant.label || `Option ${index + 1}`),
      text: String(variant.text ?? ""),
    }))
    .filter((variant) => variant.text.trim());

  if (variants.length === 0) {
    return <ToolErrorState message="Couldn't load rewritten variants. Please try again." onRetry={onRetry} />;
  }

  const markdown = variants.map((variant) => `**${variant.label}**\n\n${variant.text}`).join("\n\n");

  return (
    <div>
      <div className="grid gap-3 md:grid-cols-3">
        {variants.map((variant, index) => (
          <Variant key={`${variant.label}-${index}`} variant={variant} />
        ))}
      </div>
      <div className="panel mt-3 px-4 pb-3">
        <ToolResultActions title="Message rewriter" markdown={markdown} />
      </div>
    </div>
  );
}

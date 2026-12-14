import { AlertTriangle, CalendarDays, CircleDollarSign, HelpCircle } from "lucide-react";
import ToolErrorState from "@/components/tools/ToolErrorState";
import ToolResultActions from "@/components/tools/ToolResultActions";

function toMarkdown(summary, redFlags, keyDates, amounts, questions) {
  return [
    "## Summary",
    summary,
    "## Red flags",
    ...redFlags.map((flag) => `- **${flag.title}** — ${flag.why}`),
    "## Key dates",
    ...keyDates.map((item) => `- ${item.label}: ${item.date}`),
    "## Amounts",
    ...amounts.map((item) => `- ${item.label}: ${item.amount}`),
    "## Questions to ask",
    ...questions.map((question) => `- ${question}`),
  ].join("\n");
}

export default function DocumentResult({ data, onRetry }) {
  if (!data || typeof data !== "object") {
    return <ToolErrorState message="Couldn't load document analysis. Please try again." onRetry={onRetry} />;
  }

  const summary = typeof data.summary === "string" ? data.summary : "";
  const redFlags = (Array.isArray(data.redFlags) ? data.redFlags : [])
    .filter((flag) => flag && typeof flag === "object")
    .map((flag) => ({ title: String(flag.title ?? ""), why: String(flag.why ?? "") }));
  const keyDates = (Array.isArray(data.keyDates) ? data.keyDates : [])
    .filter((item) => item && typeof item === "object")
    .map((item) => ({ label: String(item.label ?? ""), date: String(item.date ?? "") }));
  const amounts = (Array.isArray(data.amounts) ? data.amounts : [])
    .filter((item) => item && typeof item === "object")
    .map((item) => ({ label: String(item.label ?? ""), amount: String(item.amount ?? "") }));
  const questions = (Array.isArray(data.questions) ? data.questions : []).map((q) => String(q ?? ""));

  if (!summary && redFlags.length === 0 && keyDates.length === 0 && amounts.length === 0 && questions.length === 0) {
    return <ToolErrorState message="Document desk returned an empty result. Please try again." onRetry={onRetry} />;
  }

  return (
    <div className="panel p-5">
      <p className="mono-label">Summary</p>
      <p className="mt-2 text-[14px] leading-relaxed text-ink">{summary || "No summary provided."}</p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mono-label flex items-center gap-1.5 text-danger">
            <AlertTriangle className="h-3 w-3" strokeWidth={2} /> Red flags
          </p>
          <ul className="mt-2 space-y-2">
            {redFlags.length === 0 && <li className="text-[12.5px] text-ink-muted">Nothing flagged.</li>}
            {redFlags.map((flag, index) => (
              <li key={`${flag.title}-${index}`} className="rounded-xl bg-surface-2/70 p-2.5">
                <p className="text-[12.5px] font-semibold text-ink">{flag.title}</p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-ink-soft">{flag.why}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <div>
            <p className="mono-label flex items-center gap-1.5">
              <CalendarDays className="h-3 w-3" strokeWidth={2} /> Key dates
            </p>
            <ul className="mt-2 space-y-1">
              {keyDates.length === 0 && <li className="text-[12.5px] text-ink-muted">None found.</li>}
              {keyDates.map((item, index) => (
                <li key={`${item.label}-${index}`} className="flex justify-between gap-3 text-[12.5px] text-ink-soft">
                  <span className="truncate">{item.label}</span>
                  <span className="shrink-0 font-medium text-ink">{item.date}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mono-label flex items-center gap-1.5">
              <CircleDollarSign className="h-3 w-3" strokeWidth={2} /> Amounts
            </p>
            <ul className="mt-2 space-y-1">
              {amounts.length === 0 && <li className="text-[12.5px] text-ink-muted">None found.</li>}
              {amounts.map((item, index) => (
                <li key={`${item.label}-${index}`} className="flex justify-between gap-3 text-[12.5px] text-ink-soft">
                  <span className="truncate">{item.label}</span>
                  <span className="shrink-0 font-medium text-ink">{item.amount}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <p className="mono-label flex items-center gap-1.5">
          <HelpCircle className="h-3 w-3" strokeWidth={2} /> Questions to ask
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-[12.5px] text-ink-soft">
          {questions.length === 0 && <li className="list-none pl-0 text-ink-muted">None suggested.</li>}
          {questions.map((question, index) => (
            <li key={`${question}-${index}`}>{question}</li>
          ))}
        </ul>
      </div>

      <ToolResultActions title="Document desk" markdown={toMarkdown(summary, redFlags, keyDates, amounts, questions)} />
    </div>
  );
}

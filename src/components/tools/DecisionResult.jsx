import { Scale } from "lucide-react";
import ToolErrorState from "@/components/tools/ToolErrorState";
import ToolResultActions from "@/components/tools/ToolResultActions";

export default function DecisionResult({ data, onRetry }) {
  if (!data || typeof data !== "object") {
    return <ToolErrorState message="Couldn't load decision analysis. Please try again." onRetry={onRetry} />;
  }

  const decision = typeof data.decision === "string" ? data.decision : "";
  const options = (Array.isArray(data.options) ? data.options : []).map((option) => String(option ?? ""));
  const pros = (Array.isArray(data.pros) ? data.pros : []).map((item) => String(item ?? ""));
  const cons = (Array.isArray(data.cons) ? data.cons : []).map((item) => String(item ?? ""));
  const risks = (Array.isArray(data.risks) ? data.risks : []).map((item) => String(item ?? ""));
  const changeMyMind = (Array.isArray(data.changeMyMind) ? data.changeMyMind : []).map((item) => String(item ?? ""));
  const criteria = (Array.isArray(data.criteria) ? data.criteria : [])
    .filter((criterion) => criterion && typeof criterion === "object")
    .map((criterion) => ({
      name: String(criterion.name ?? ""),
      weight: Number.isFinite(Number(criterion.weight)) ? Number(criterion.weight) : 1,
      scores: Array.isArray(criterion.scores) ? criterion.scores.map((score) => Number(score) || 0) : [],
    }));

  if (!decision && options.length === 0 && criteria.length === 0) {
    return <ToolErrorState message="Decision coach returned an empty result. Please try again." onRetry={onRetry} />;
  }

  const totals = options.map((_, optionIndex) =>
    criteria.reduce((sum, criterion) => sum + (criterion.scores[optionIndex] ?? 0) * (criterion.weight ?? 1), 0),
  );
  const maxScore = totals.length > 0 ? Math.max(...totals) : null;
  const topIndexes =
    maxScore === null ? [] : totals.map((t, i) => (t === maxScore ? i : -1)).filter((i) => i !== -1);
  const topNames = topIndexes.map((i) => options[i]).filter(Boolean);
  const verdict =
    topNames.length === 1
      ? `Scores favour: ${topNames[0]} (${maxScore} pts)`
      : topNames.length > 1
        ? `Tied on score: ${topNames.join(" & ")} (${maxScore} pts)`
        : "";

  const markdown = [
    `## ${decision || "Decision analysis"}`,
    verdict ? `**Verdict:** ${verdict}` : "",
    "### Options",
    ...options.map((option) => `- ${option}`),
    "### Pros",
    ...pros.map((item) => `- ${item}`),
    "### Cons",
    ...cons.map((item) => `- ${item}`),
    "### Weighted scores",
    ...criteria.map(
      (criterion) =>
        `- ${criterion.name} (weight ${criterion.weight}): ${options
          .map((option, index) => `${option} ${criterion.scores[index] ?? 0}`)
          .join(" · ")}`,
    ),
    verdict ? `### Recommendation\n${verdict}` : "",
    "### Risks",
    ...risks.map((item) => `- ${item}`),
    "### What would change my mind",
    ...changeMyMind.map((item) => `- ${item}`),
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div className="space-y-3">
      <div className="panel p-4">
        <p className="mono-label">Decision</p>
        <p className="mt-1.5 font-heading text-[15px] font-semibold text-ink">{decision || "Decision summary"}</p>
        {verdict && (
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-lavender px-2.5 py-1 text-[12px] font-medium text-brandink">
            <Scale className="h-3 w-3" strokeWidth={2} /> {verdict}
          </p>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="panel p-4">
          <p className="mono-label text-success">Pros</p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-[12.5px] text-ink-soft">
            {pros.map((item, index) => (
              <li key={`${item}-${index}`}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="panel p-4">
          <p className="mono-label text-danger">Cons</p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-[12.5px] text-ink-soft">
            {cons.map((item, index) => (
              <li key={`${item}-${index}`}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="panel overflow-x-auto p-4">
        <p className="mono-label">Weighted score</p>
        <table className="mt-2 w-full border-collapse text-[12.5px]">
          <thead>
            <tr className="text-ink-muted">
              <th className="border-b border-line py-1.5 text-left font-medium">Criterion</th>
              <th className="border-b border-line py-1.5 text-left font-medium">Weight</th>
              {options.map((option, index) => (
                <th key={`${option}-${index}`} className="border-b border-line py-1.5 text-left font-medium">
                  {option}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {criteria.map((criterion, cIndex) => (
              <tr key={`${criterion.name}-${cIndex}`}>
                <td className="border-b border-line py-1.5 text-ink">{criterion.name}</td>
                <td className="border-b border-line py-1.5 text-ink-soft">{criterion.weight}</td>
                {options.map((option, index) => (
                  <td key={`${option}-${index}`} className="border-b border-line py-1.5 text-ink-soft">
                    {criterion.scores[index] ?? "–"}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td className="py-1.5 font-semibold text-ink">Total</td>
              <td className="py-1.5" />
              {totals.map((total, index) => (
                <td key={index} className="py-1.5 font-semibold text-ink">
                  {total}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="panel p-4">
          <p className="mono-label">Risks</p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-[12.5px] text-ink-soft">
            {risks.map((item, index) => (
              <li key={`${item}-${index}`}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="panel p-4">
          <p className="mono-label">What would change my mind</p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-[12.5px] text-ink-soft">
            {changeMyMind.map((item, index) => (
              <li key={`${item}-${index}`}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="panel px-4 pb-3">
        <ToolResultActions title="Decision coach" markdown={markdown} />
      </div>
    </div>
  );
}

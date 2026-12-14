import { Check, RotateCcw, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import ToolErrorState from "@/components/tools/ToolErrorState";
import ToolResultActions from "@/components/tools/ToolResultActions";

function Flashcards({ cards }) {
  const [flipped, setFlipped] = useState({});

  if (cards.length === 0) {
    return <p className="panel p-4 text-[12.5px] text-ink-muted">No flashcards generated.</p>;
  }

  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      {cards.map((card, index) => (
        <button
          key={`${card.front}-${index}`}
          type="button"
          onClick={() => setFlipped((prev) => ({ ...prev, [index]: !prev[index] }))}
          className="panel flex min-h-[92px] flex-col justify-center p-3.5 text-left transition hover:border-brand-1/40"
        >
          <span className="mono-label text-[9px]">{flipped[index] ? "Answer" : "Tap to flip"}</span>
          <span className={cn("mt-1 text-[13px] leading-relaxed", flipped[index] ? "text-brandink" : "font-medium text-ink")}>
            {flipped[index] ? card.back : card.front}
          </span>
        </button>
      ))}
    </div>
  );
}

function Quiz({ questions }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  if (questions.length === 0) {
    return <p className="panel p-4 text-[12.5px] text-ink-muted">No quiz questions generated.</p>;
  }

  const score = questions.reduce((total, question, index) => total + (answers[index] === question.answer ? 1 : 0), 0);

  return (
    <div>
      <div className="space-y-3">
        {questions.map((question, index) => (
          <div key={`${question.question}-${index}`} className="rounded-xl border border-line p-3">
            <p className="text-[13px] font-medium text-ink">
              {index + 1}. {question.question}
            </p>
            <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {question.options.map((option, optionIndex) => {
                const chosen = answers[index] === optionIndex;
                const correct = submitted && optionIndex === question.answer;
                const wrong = submitted && chosen && optionIndex !== question.answer;
                return (
                  <button
                    key={`${option}-${optionIndex}`}
                    type="button"
                    disabled={submitted}
                    onClick={() => setAnswers((prev) => ({ ...prev, [index]: optionIndex }))}
                    className={cn(
                      "flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-[12.5px] transition",
                      correct
                        ? "border-success/50 bg-success/10 text-ink"
                        : wrong
                          ? "border-danger/50 bg-danger/10 text-ink"
                          : chosen
                            ? "border-brand-1/50 bg-lavender text-brandink"
                            : "border-line text-ink-soft hover:text-ink",
                    )}
                  >
                    {correct ? <Check className="h-3 w-3" /> : wrong ? <X className="h-3 w-3" /> : null}
                    {option}
                  </button>
                );
              })}
            </div>
            {submitted && question.why && <p className="mt-2 text-[12px] text-ink-muted">{question.why}</p>}
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-3">
        {submitted ? (
          <>
            <p className="text-[13px] font-semibold text-ink">
              Score: {score}/{questions.length}
            </p>
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setSubmitted(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[12px] text-ink-soft transition hover:text-ink"
            >
              <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
              Try again
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setSubmitted(true)}
            className="rounded-full bg-ink px-4 py-1.5 text-[12px] font-semibold text-background transition hover:opacity-90"
          >
            Check my answers
          </button>
        )}
      </div>
    </div>
  );
}

export default function StudyResult({ data, onRetry }) {
  if (!data || typeof data !== "object") {
    return <ToolErrorState message="Couldn't load study material. Please try again." onRetry={onRetry} />;
  }

  const summary = typeof data.summary === "string" ? data.summary : "";
  const cards = (Array.isArray(data.flashcards) ? data.flashcards : [])
    .filter((card) => card && typeof card === "object")
    .map((card) => ({ front: String(card.front ?? ""), back: String(card.back ?? "") }));
  const quiz = (Array.isArray(data.quiz) ? data.quiz : [])
    .filter((q) => q && typeof q === "object")
    .map((q) => ({
      question: String(q.question ?? ""),
      options: Array.isArray(q.options) ? q.options.map((opt) => String(opt ?? "")) : [],
      answer: Number.isInteger(q.answer) ? q.answer : 0,
      why: String(q.why ?? ""),
    }));

  if (!summary && cards.length === 0 && quiz.length === 0) {
    return <ToolErrorState message="Study mode returned an empty result. Please try again." onRetry={onRetry} />;
  }

  const markdown = [
    "## Summary",
    summary,
    "## Flashcards",
    ...cards.map((card) => `- ${card.front} → ${card.back}`),
    "## Quiz",
    ...quiz.map(
      (question, index) =>
        `${index + 1}. ${question.question}\n   Options: ${question.options.join(" · ")}\n   Answer: ${
          question.options[question.answer] ?? ""
        } — ${question.why}`,
    ),
  ].join("\n");

  return (
    <div className="space-y-4">
      <div className="panel p-4">
        <p className="mono-label">Summary</p>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink">{summary || "No summary provided."}</p>
      </div>
      <div>
        <p className="mono-label mb-2">Flashcards</p>
        <Flashcards cards={cards} />
      </div>
      <div>
        <p className="mono-label mb-2">Quiz</p>
        <Quiz questions={quiz} />
      </div>
      <div className="panel px-4 pb-3">
        <ToolResultActions title="Study mode" markdown={markdown} />
      </div>
    </div>
  );
}

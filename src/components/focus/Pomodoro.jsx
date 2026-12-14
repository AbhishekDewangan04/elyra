import { db } from "@/lib/db";
import { Pause, Play, RotateCcw, Timer } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const FOCUS_MINUTES = 25;
const BREAK_MINUTES = 5;

function clock(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function Pomodoro({ conversationId, lens }) {
  const [seconds, setSeconds] = useState(FOCUS_MINUTES * 60);
  const [running, setRunning] = useState(false);
  const [onBreak, setOnBreak] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (seconds > 0 || !running) return;
    setRunning(false);
    if (onBreak) {
      setOnBreak(false);
      setSeconds(FOCUS_MINUTES * 60);
      toast("Break over — ready for another round?");
      return;
    }
    db.FocusSession.create({ minutes: FOCUS_MINUTES, conversation_id: conversationId ?? "", lens: lens ?? "general" })
      .catch(() => {});
    toast("25 focused minutes logged", { description: "Take five. It counts in Insights." });
    setOnBreak(true);
    setSeconds(BREAK_MINUTES * 60);
  }, [seconds, running, onBreak, conversationId, lens]);

  function reset() {
    setRunning(false);
    setOnBreak(false);
    setSeconds(FOCUS_MINUTES * 60);
  }

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-1",
        onBreak ? "border-success/40 bg-success/10" : "border-line bg-surface",
      )}
      aria-label="Pomodoro timer"
    >
      <Timer className={cn("h-3.5 w-3.5", onBreak ? "text-success" : "text-brand-1")} strokeWidth={1.75} aria-hidden="true" />
      <span className="font-mono text-[11px] tabular-nums text-ink" aria-live="off">
        {clock(seconds)}
      </span>
      <span className="hidden font-mono text-[9px] uppercase tracking-[0.12em] text-ink-muted sm:inline">
        {onBreak ? "break" : "focus"}
      </span>
      <button
        type="button"
        onClick={() => setRunning((value) => !value)}
        aria-label={running ? "Pause timer" : "Start timer"}
        className="ml-0.5 text-ink-soft transition hover:text-ink"
      >
        {running ? <Pause className="h-3.5 w-3.5" strokeWidth={2} /> : <Play className="h-3.5 w-3.5" strokeWidth={2} />}
      </button>
      <button type="button" onClick={reset} aria-label="Reset timer" className="text-ink-muted transition hover:text-ink">
        <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
      </button>
    </div>
  );
}
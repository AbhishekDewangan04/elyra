import { useServerFn } from "@tanstack/react-start";
import { CalendarRange, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { weeklyReview } from "@/lib/server-fns";

export default function WeeklyReviewCard() {
  const run = useServerFn(weeklyReview);
  const [state, setState] = useState({ loading: true, text: "" });

  useEffect(() => {
    let alive = true;
    run()
      .then((res) => {
        if (alive) setState({ loading: false, text: res?.text ?? "" });
      })
      .catch(() => {
        if (alive) setState({ loading: false, text: "" });
      });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="panel mt-3 p-4">
      <div className="flex items-center gap-2">
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-lavender text-brandink">
          <CalendarRange className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <p className="mono-label">Weekly review</p>
      </div>

      {state.loading ? (
        <p className="mt-3 flex items-center gap-2 text-[12.5px] text-ink-muted">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Reading your week…
        </p>
      ) : state.text ? (
        <div className="chat-md mt-2 text-[13px]">
          <ReactMarkdown>{state.text}</ReactMarkdown>
        </div>
      ) : (
        <p className="mt-2 text-[12.5px] text-ink-muted">Chat a little this week and your review lands here.</p>
      )}
    </div>
  );
}
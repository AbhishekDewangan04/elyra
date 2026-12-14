import { db } from "@/lib/db";
import { BarChart3, Brain, Library, MessageSquare, Timer } from "lucide-react";
import { useEffect, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { ErrorBlock } from "@/components/common/States";
import BadgesRow from "@/components/insights/BadgesRow";
import WeeklyReviewCard from "@/components/insights/WeeklyReviewCard";
import { LENSES, getLens } from "@/lib/lenses";

function dayKey(row) {
  const raw = row.date ?? row.day ?? row.created_date ?? row._id ?? "";
  return String(raw).slice(0, 10);
}

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="panel flex items-center gap-3 p-4">
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-lavender text-brandink">
        <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <span>
        <span className="block font-heading text-[20px] font-bold leading-none text-ink">{value}</span>
        <span className="mt-1 block font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-muted">{label}</span>
      </span>
    </div>
  );
}

export default function InsightsBoard() {
  const [counts, setCounts] = useState(null);
  const [byDay, setByDay] = useState([]);
  const [byLens, setByLens] = useState([]);
  const [badges, setBadges] = useState([]);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;

    async function load() {
      const [chats, messages, memories, prompts, sessions] = await Promise.all([
        db.Conversation.count(),
        db.Message.count(),
        db.Memory.count(),
        db.Prompt.count(),
        db.FocusSession.list({ limit: 200 }),
      ]);
      if (!alive) return;
      setCounts({
        chats,
        messages,
        memories,
        prompts,
        focus: (sessions.items ?? []).reduce((sum, session) => sum + Number(session.minutes ?? 0), 0),
      });

      const badgePage = await db.Badge.list({ limit: 50 }).catch(() => null);
      if (alive) setBadges(badgePage?.items ?? []);

      const [dayResult, lensResult] = await Promise.all([
        db.Message.aggregate({ dateBucket: { field: "created_date", unit: "day" } }).catch(() => null),
        db.Conversation.aggregate({ groupBy: "persona" }).catch(() => null),
      ]);
      if (!alive) return;

      setByDay(
        (dayResult?.rows ?? [])
          .map((row) => ({ day: dayKey(row), count: Number(row.count ?? 0) }))
          .filter((row) => row.day)
          .sort((a, b) => a.day.localeCompare(b.day))
          .slice(-14),
      );
      setByLens((lensResult?.rows ?? []).map((row) => ({ id: row.persona ?? "general", count: Number(row.count ?? 0) })));
    }

    load().catch(() => {
      if (alive) setFailed(true);
    });
    return () => {
      alive = false;
    };
  }, [attempt]);

  const lensTotal = byLens.reduce((sum, row) => sum + row.count, 0) || 1;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <p className="mono-label">How you work with Elyra</p>
      <h1 className="mt-2 font-heading text-[28px] font-bold tracking-[-0.035em] text-ink sm:text-[34px]">
        Insights <span className="text-gradient">panel.</span>
      </h1>

      {failed && (
        <div className="mt-6">
          <ErrorBlock
            title="Insights didn't load"
            body="We couldn't reach your activity. Retry, or refresh the page."
            onRetry={() => {
              setFailed(false);
              setAttempt((value) => value + 1);
            }}
          />
        </div>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Stat icon={MessageSquare} label="Chats" value={counts ? counts.chats : "–"} />
        <Stat icon={BarChart3} label="Messages" value={counts ? counts.messages : "–"} />
        <Stat icon={Brain} label="Memories" value={counts ? counts.memories : "–"} />
        <Stat icon={Library} label="Prompts" value={counts ? counts.prompts : "–"} />
        <Stat icon={Timer} label="Focus min" value={counts ? counts.focus : "–"} />
      </div>

      <BadgesRow earned={badges} />

      <div className="panel mt-3 p-4">
        <p className="mono-label">Messages · last 14 days</p>
        {byDay.length === 0 ? (
          <p className="mt-6 mb-6 text-center text-[12.5px] text-ink-muted">Activity shows up here once you start chatting.</p>
        ) : (
          <div className="mt-3 h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byDay} margin={{ top: 4, right: 4, bottom: 0, left: 4 }}>
                <XAxis
                  dataKey="day"
                  tickFormatter={(value) => value.slice(5)}
                  tick={{ fontSize: 10, fill: "hsl(var(--ink-muted))" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "hsl(var(--surface-2))" }}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid hsl(var(--line))",
                    background: "hsl(var(--surface))",
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" fill="hsl(var(--brand-1))" radius={[6, 6, 0, 0]} maxBarSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="panel mt-3 p-4">
        <p className="mono-label">Lens usage</p>
        {byLens.length === 0 ? (
          <p className="mt-3 text-[12.5px] text-ink-muted">Pick a lens in a chat and it appears here.</p>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {byLens
              .sort((a, b) => b.count - a.count)
              .map((row) => (
                <li key={row.id} className="flex items-center gap-3">
                  <span className="w-32 shrink-0 truncate text-[12.5px] text-ink">{getLens(row.id).name}</span>
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                    <span
                      className="block h-full rounded-full bg-gradient-to-r from-brand-1 to-brand-3"
                      style={{ width: `${Math.max(6, (row.count / lensTotal) * 100)}%` }}
                    />
                  </span>
                  <span className="w-6 shrink-0 text-right font-mono text-[10.5px] text-ink-muted">{row.count}</span>
                </li>
              ))}
          </ul>
        )}
      </div>

      <WeeklyReviewCard />

      <p className="mt-4 text-[11.5px] text-ink-muted">
        {LENSES.length} lenses available · data stays in your account.
      </p>
    </div>
  );
}
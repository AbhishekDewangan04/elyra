import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { db } from "@/lib/db";
import { getLens } from "@/lib/lenses";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authed/admin")({
  ssr: false,
  head: () => pageMeta({ title: "Admin", description: "Users, activity and errors." }),
  component: AdminPage,
});

function AdminPage() {
  const { user } = Route.useRouteContext();
  const [users, setUsers] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      db.User.list({ all: true, limit: 500 }).catch(() => ({ items: [] })),
      db.Conversation.list({ all: true, limit: 1000 }).catch(() => ({ items: [] })),
      db.Message.list({ all: true, limit: 2000 }).catch(() => ({ items: [] })),
      db.ErrorLog.list({ all: true, sort: "-created_date", limit: 50 }).catch(() => ({ items: [] })),
    ])
      .then(([uPage, cPage, mPage, ePage]) => {
        setUsers(uPage.items ?? []);
        setConversations(cPage.items ?? []);
        setMessages(mPage.items ?? []);
        setErrors(ePage.items ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (user?.role !== "admin") return;
    load();
  }, [user?.role, load]);

  const stats = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const sevenDaysAgo = new Date(Date.now() - 7 * 86400000).toISOString();

    const messagesToday = messages.filter((m) => String(m.created_date || "").slice(0, 10) === today).length;
    const activeUids = new Set(
      messages.filter((m) => String(m.created_date || "") >= sevenDaysAgo && m.uid).map((m) => m.uid),
    );
    for (const u of users) {
      if (String(u.last_login || "") >= sevenDaysAgo) activeUids.add(u.uid || u.id);
    }

    const dayCounts = {};
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
      dayCounts[d] = 0;
    }
    for (const m of messages) {
      const d = String(m.created_date || "").slice(0, 10);
      if (d in dayCounts) dayCounts[d] += 1;
    }
    const chartData = Object.entries(dayCounts).map(([day, count]) => ({ day, count }));

    const lensMap = new Map();
    for (const c of conversations) {
      const key = c.persona || "general";
      lensMap.set(key, (lensMap.get(key) ?? 0) + 1);
    }
    const topLenses = Array.from(lensMap.entries())
      .map(([persona, count]) => ({ persona, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const msgByUid = new Map();
    for (const m of messages) {
      if (!m.uid) continue;
      msgByUid.set(m.uid, (msgByUid.get(m.uid) ?? 0) + 1);
    }

    const userRows = users.map((u) => {
      const uid = u.uid || u.id;
      return {
        id: u.id,
        name: u.name || u.full_name || "User",
        email: u.email || "",
        lastActive: u.last_login || u.updated_date || u.created_date || "",
        messageCount: msgByUid.get(uid) ?? 0,
      };
    });

    return {
      totalUsers: users.length,
      totalChats: conversations.length,
      totalMessages: messages.length,
      messagesToday,
      active7d: activeUids.size,
      chartData,
      topLenses,
      userRows,
    };
  }, [users, conversations, messages]);

  async function clearErrors() {
    setClearing(true);
    try {
      await Promise.all(errors.map((e) => db.ErrorLog.delete(e.id).catch(() => null)));
      setErrors([]);
    } finally {
      setClearing(false);
    }
  }

  if (user?.role !== "admin") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="mono-label">Restricted</p>
        <h1 className="mt-2 font-heading text-[24px] font-bold text-ink">Admins only</h1>
        <p className="mt-2 text-[13px] text-ink-soft">This page is for the app owner.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <p className="mono-label">Owner view</p>
          <h1 className="mt-1 font-heading text-[28px] font-bold tracking-[-0.035em] text-ink sm:text-[34px]">
            Admin<span className="text-gradient">.</span>
          </h1>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Link
            to="/app"
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-2 text-[12.5px] font-medium text-ink-soft transition hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to app
          </Link>
          <Link
            to="/app"
            aria-label="Close admin"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-ink-muted transition hover:text-ink"
          >
            <X className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: "Total users", value: stats.totalUsers },
          { label: "Chats", value: stats.totalChats },
          { label: "Messages", value: stats.totalMessages },
          { label: "Messages today", value: stats.messagesToday },
          { label: "Active users (7d)", value: stats.active7d },
        ].map((stat) => (
          <div key={stat.label} className="panel p-4">
            <p className="mono-label">{stat.label}</p>
            <p className="mt-1.5 font-heading text-[24px] font-bold text-ink">{loading ? "—" : stat.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-3">
        <section className="panel p-4 lg:col-span-2">
          <p className="mono-label">Messages · last 7 days</p>
          <div className="mt-3 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.chartData} margin={{ top: 6, right: 6, bottom: 0, left: 6 }}>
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
                <Bar dataKey="count" fill="#6D4AFF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel p-4">
          <h2 className="font-heading text-[14px] font-semibold text-ink">Top lenses</h2>
          {stats.topLenses.length === 0 ? (
            <p className="mt-4 text-[12.5px] text-ink-muted">No conversations yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {stats.topLenses.map((row) => (
                <li key={row.persona} className="flex items-center gap-2 py-2 text-[12.5px]">
                  <span className="flex-1 text-ink-soft">{getLens(row.persona).name}</span>
                  <span className="font-mono text-[11px] text-ink">{row.count}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-3">
        <section className="panel p-4 lg:col-span-2">
          <h2 className="font-heading text-[14px] font-semibold text-ink">Users</h2>
          {stats.userRows.length === 0 ? (
            <p className="mt-3 text-[12.5px] text-ink-muted">No users yet.</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-line font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                    <th className="py-2 pr-3 font-medium">Name</th>
                    <th className="py-2 pr-3 font-medium">Email</th>
                    <th className="py-2 pr-3 font-medium">Last active</th>
                    <th className="py-2 text-right font-medium">Messages</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {stats.userRows.map((row) => (
                    <tr key={row.id}>
                      <td className="py-2 pr-3 font-medium text-ink">{row.name}</td>
                      <td className="py-2 pr-3 text-ink-soft">{row.email}</td>
                      <td className="py-2 pr-3 text-ink-muted">{row.lastActive ? String(row.lastActive).slice(0, 10) : "—"}</td>
                      <td className="py-2 text-right font-mono text-[11px] text-ink">{row.messageCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel p-4">
          <div className="flex items-center gap-2">
            <h2 className="font-heading text-[14px] font-semibold text-ink">Recent errors</h2>
            {errors.length > 0 && (
              <button
                type="button"
                onClick={clearErrors}
                disabled={clearing}
                className="ml-auto inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[11px] font-medium text-ink-soft transition hover:text-danger disabled:opacity-50"
              >
                <Trash2 className="h-3 w-3" /> Clear
              </button>
            )}
          </div>
          {errors.length === 0 ? (
            <p className="mt-3 text-[12.5px] text-ink-muted">No recent errors logged.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {errors.map((err) => (
                <li key={err.id} className="py-2">
                  <p className="truncate text-[12.5px] font-medium text-danger">{err.message}</p>
                  <p className="mt-0.5 truncate font-mono text-[10px] text-ink-muted">{err.where || "app"}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

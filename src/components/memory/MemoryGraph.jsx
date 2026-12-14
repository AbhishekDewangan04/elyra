import { db } from "@/lib/db";
import { Loader2, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

const CATEGORIES = ["Job", "Goal", "Style", "Preference", "Other"];
const COLORS = { Job: "#6D4AFF", Goal: "#C13CC8", Style: "#FF4D8D", Preference: "#16A34A", Other: "#64748B" };
const WIDTH = 720;
const HEIGHT = 420;

export default function MemoryGraph({ memories, onChanged }) {
  const [selected, setSelected] = useState(null);
  const [draft, setDraft] = useState("");
  const [category, setCategory] = useState("Other");
  const [busy, setBusy] = useState(false);

  const groups = useMemo(
    () =>
      CATEGORIES.map((name, index) => {
        const all = memories.filter((memory) => (memory.category || "Other") === name);
        const items = all.slice(0, 8);
        const angle = (index / CATEGORIES.length) * Math.PI * 2 - Math.PI / 2;
        const cx = WIDTH / 2 + Math.cos(angle) * 250;
        const cy = HEIGHT / 2 + Math.sin(angle) * 120;
        const nodes = items.map((memory, i) => {
          const step = items.length > 1 ? (i / (items.length - 1) - 0.5) * 1.5 : 0;
          return {
            memory,
            x: cx + Math.cos(angle + Math.PI / 2) * step * 44,
            y: cy + Math.sin(angle + Math.PI / 2) * step * 44,
          };
        });
        return { name, color: COLORS[name], cx, cy, nodes, total: all.length };
      }).filter((group) => group.total > 0),
    [memories],
  );

  function pick(memory) {
    setSelected(memory);
    setDraft(memory.fact);
    setCategory(memory.category || "Other");
  }

  async function save() {
    if (!selected || !draft.trim()) return;
    setBusy(true);
    try {
      await db.Memory.update(selected.id, { fact: draft.trim(), category });
      toast("Memory updated");
      setSelected(null);
      onChanged();
    } catch {
      toast("Couldn't update that memory");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!selected) return;
    setBusy(true);
    try {
      await db.Memory.delete(selected.id);
      toast("Memory deleted");
      setSelected(null);
      onChanged();
    } catch {
      toast("Couldn't delete that memory");
    } finally {
      setBusy(false);
    }
  }

  if (!memories.length) {
    return (
      <div className="panel mt-4 p-8 text-center">
        <p className="text-[13.5px] text-ink-soft">Nothing to map yet.</p>
        <p className="mt-1 text-[12.5px] text-ink-muted">Facts appear here once Elyra remembers something.</p>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <div className="panel overflow-hidden p-2">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-auto w-full" role="img" aria-label="Memory graph">
          {groups.map((group) => (
            <g key={group.name}>
              {group.nodes.map((node, index) =>
                index === 0 ? null : (
                  <line
                    key={`link-${node.memory.id}`}
                    x1={group.nodes[index - 1].x}
                    y1={group.nodes[index - 1].y}
                    x2={node.x}
                    y2={node.y}
                    stroke={group.color}
                    strokeWidth={1}
                    opacity={0.3}
                  />
                ),
              )}
              <text
                x={group.cx}
                y={group.cy - 26}
                textAnchor="middle"
                fill={group.color}
                fontSize={9}
                letterSpacing={1.4}
                style={{ textTransform: "uppercase", fontFamily: "var(--font-mono)" }}
              >
                {group.name}
              </text>
              {group.nodes.map((node) => (
                <g key={node.memory.id} onClick={() => pick(node.memory)} className="cursor-pointer">
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={selected?.id === node.memory.id ? 9 : 6}
                    fill={group.color}
                    opacity={selected && selected.id !== node.memory.id ? 0.55 : 1}
                  />
                  <circle cx={node.x} cy={node.y} r={13} fill="transparent" />
                  <title>{node.memory.fact}</title>
                </g>
              ))}
            </g>
          ))}
        </svg>
      </div>

      <div className="mt-2 flex flex-wrap gap-2">
        {groups.map((group) => (
          <span key={group.name} className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-muted">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: group.color }} />
            {group.name} · {group.total}
          </span>
        ))}
      </div>

      {selected && (
        <div className="panel mt-3 p-4">
          <p className="mono-label">Edit memory</p>
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            rows={2}
            aria-label="Memory fact"
            className="mt-2 w-full resize-none rounded-xl border border-line bg-surface-2/50 px-3 py-2 text-[13px] text-ink focus:outline-none focus:ring-2 focus:ring-brand-1/25"
          />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              aria-label="Category"
              className="rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[12px] text-ink-soft"
            >
              {CATEGORIES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={save}
              disabled={busy}
              className="btn-gradient inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold disabled:opacity-60"
            >
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save
            </button>
            <button
              type="button"
              onClick={remove}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[12.5px] font-medium text-ink-soft transition hover:border-danger/40 hover:text-danger disabled:opacity-60"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} /> Delete
            </button>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="ml-auto text-[12px] text-ink-muted hover:text-ink"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
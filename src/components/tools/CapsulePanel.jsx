import { db } from "@/lib/db";
import { Archive, Loader2, Lock, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { awardBadges } from "@/lib/badges";

function today() {
  return new Date().toISOString().slice(0, 10);
}

export default function CapsulePanel() {
  const [capsules, setCapsules] = useState([]);
  const [note, setNote] = useState("");
  const [openDate, setOpenDate] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const page = await db.Capsule.list({ sort: "open_date", limit: 50 });
    setCapsules(page.items ?? []);
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  async function create(event) {
    event.preventDefault();
    if (!note.trim() || !openDate) return;
    setBusy(true);
    try {
      await db.Capsule.create({ note: note.trim(), open_date: openDate, opened: false });
      setNote("");
      setOpenDate("");
      await load();
      await awardBadges("first_capsule");
      toast("Capsule sealed", { description: `Opens ${openDate}` });
    } catch {
      toast("Couldn't seal that capsule");
    } finally {
      setBusy(false);
    }
  }

  async function open(capsule) {
    setCapsules((prev) => prev.map((item) => (item.id === capsule.id ? { ...item, opened: true } : item)));
    await db.Capsule.update(capsule.id, { opened: true }).catch(() => {});
  }

  async function remove(capsule) {
    setCapsules((prev) => prev.filter((item) => item.id !== capsule.id));
    await db.Capsule.delete(capsule.id).catch(() => toast("Couldn't delete that capsule"));
  }

  return (
    <section className="mt-8">
      <p className="mono-label">Time capsule</p>
      <h2 className="mt-1.5 font-heading text-[19px] font-semibold text-ink">Write to your future self.</h2>
      <p className="mt-1 text-[12.5px] text-ink-soft">
        Seal a note with a date. It resurfaces in your daily brief on that day.
      </p>

      <form onSubmit={create} className="panel mt-3 space-y-2 p-4">
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={3}
          placeholder="What should future you remember about today?"
          aria-label="Capsule note"
          className="w-full resize-none rounded-xl border border-line bg-surface-2/50 px-3 py-2.5 text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-1/25"
        />
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={openDate}
            min={today()}
            onChange={(event) => setOpenDate(event.target.value)}
            aria-label="Open date"
            className="rounded-xl border border-line bg-surface px-2.5 py-1.5 text-[12.5px] text-ink-soft"
          />
          <button
            type="submit"
            disabled={busy || !note.trim() || !openDate}
            className="btn-gradient inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Archive className="h-3.5 w-3.5" strokeWidth={1.75} />}
            Seal it
          </button>
        </div>
      </form>

      {capsules.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {capsules.map((capsule) => {
            const due = capsule.open_date && capsule.open_date <= today();
            const revealed = capsule.opened || due;
            return (
              <li key={capsule.id} className="panel flex items-start gap-3 px-4 py-3">
                <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-lavender text-brandink">
                  {revealed ? <Archive className="h-3.5 w-3.5" strokeWidth={1.75} /> : <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="mono-label text-[9.5px]">{capsule.open_date}</p>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-ink">
                    {revealed ? capsule.note : "Sealed — opens on the date above."}
                  </p>
                  {due && !capsule.opened && (
                    <button
                      type="button"
                      onClick={() => open(capsule)}
                      className="mt-1 text-[12px] font-semibold text-brandink hover:underline"
                    >
                      Mark as opened
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => remove(capsule)}
                  aria-label="Delete capsule"
                  className="text-ink-muted transition hover:text-danger"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
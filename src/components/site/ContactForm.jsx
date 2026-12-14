import { db } from "@/lib/db";
import { useState } from "react";
import { Loader2, Send } from "lucide-react";

const EMPTY = { name: "", email: "", message: "" };

export default function ContactForm() {
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Add your name, email and a message.");
      return;
    }
    setSending(true);
    setError("");
    try {
      await db.ContactMessage.create({
        name: form.name.trim(),
        email: form.email.trim(),
        message: form.message.trim(),
      });
      setForm(EMPTY);
      setSent(true);
    } catch {
      setError("That didn't send. Try again in a moment.");
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="panel p-6">
        <p className="mono-label text-success">Message received</p>
        <p className="mt-2 text-[13.5px] leading-relaxed text-ink-soft">
          Thanks — we read every note and reply within two working days.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-4 text-[12.5px] font-semibold text-brandink"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="panel p-6">
      <p className="mono-label">Write to us</p>
      <div className="mt-3 space-y-2.5">
        <div className="grid gap-2.5 sm:grid-cols-2">
          <input
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            placeholder="Your name"
            aria-label="Your name"
            className="w-full rounded-xl border border-line bg-surface-2/50 px-3 py-2 text-[13px] text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-1/25"
          />
          <input
            type="email"
            value={form.email}
            onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
            placeholder="you@example.com"
            aria-label="Your email"
            className="w-full rounded-xl border border-line bg-surface-2/50 px-3 py-2 text-[13px] text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-1/25"
          />
        </div>
        <textarea
          value={form.message}
          onChange={(event) => setForm((prev) => ({ ...prev, message: event.target.value }))}
          rows={4}
          placeholder="What's on your mind?"
          aria-label="Your message"
          className="w-full resize-none rounded-xl border border-line bg-surface-2/50 px-3 py-2 text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-1/25"
        />
      </div>
      {error && <p className="mt-2 text-[12.5px] text-danger">{error}</p>}
      <button
        type="submit"
        disabled={sending}
        className="btn-gradient mt-3 inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold disabled:opacity-70"
      >
        {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" strokeWidth={1.75} />}
        {sending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
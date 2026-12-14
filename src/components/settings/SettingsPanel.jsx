import { db } from "@/lib/db";
import { updateProfile } from "firebase/auth";
import { Download, Loader2, LogOut, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import CustomLensesPanel from "@/components/settings/CustomLensesPanel";
import NotificationsCard from "@/components/settings/NotificationsCard";
import ReferralCard from "@/components/settings/ReferralCard";
import StyleProfileCard from "@/components/settings/StyleProfileCard";
import { useAuth } from "@/lib/AuthContext";
import { auth } from "@/lib/firebase";
import { useSettings } from "@/lib/settings-context";
import { useTheme } from "@/lib/theme";
import { downloadJson, downloadMarkdown } from "@/lib/export";
import { refreshConversations } from "@/lib/appEvents";
import { cn } from "@/lib/utils";

const LANGUAGES = ["English", "Hindi", "Hinglish"];
const LEVELS = [
  { id: "simple", label: "Simple" },
  { id: "normal", label: "Normal" },
  { id: "expert", label: "Expert" },
];
const TONES = [
  { id: "formal", label: "Formal — precise and professional" },
  { id: "warm", label: "Warm — friendly and clear" },
  { id: "direct", label: "Direct — answer first, no filler" },
  { id: "casual", label: "Casual — like texting a friend" },
  { id: "hinglish", label: "Hinglish-casual — Hindi mixed with English" },
];

function Section({ title, hint, children }) {
  return (
    <section className="panel p-5">
      <h2 className="font-heading text-[15px] font-semibold text-ink">{title}</h2>
      {hint && <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function SettingsPanel() {
  const { settings, update, loading } = useSettings();
  const { theme, setTheme } = useTheme();
  const { user, logout, refresh } = useAuth();
  const [instructions, setInstructions] = useState("");
  const [savingInstructions, setSavingInstructions] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [busy, setBusy] = useState("");

  useEffect(() => {
    if (settings) setInstructions(settings.system_instructions ?? "");
  }, [settings?.id]);

  useEffect(() => {
    setDisplayName(settings?.display_name ?? user?.full_name ?? "");
  }, [settings?.display_name, user?.full_name]);

  async function saveDisplayName() {
    const next = displayName.trim();
    if (!next) {
      toast("Enter a display name");
      return;
    }
    setSavingName(true);
    try {
      await update({ display_name: next });
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { displayName: next }).catch(() => null);
        await db.User.upsert(auth.currentUser.uid, { name: next }).catch(() => null);
        await refresh().catch(() => null);
      }
      toast("Display name updated");
    } catch {
      toast("Couldn't update display name");
    } finally {
      setSavingName(false);
    }
  }

  async function saveInstructions() {
    setSavingInstructions(true);
    try {
      await update({ system_instructions: instructions.trim() });
      toast("Instructions saved");
    } finally {
      setSavingInstructions(false);
    }
  }

  function changeTheme(next) {
    setTheme(next);
    update({ theme: next });
  }

  async function exportEverything() {
    setBusy("export");
    try {
      const [conversationPage, messagePage] = await Promise.all([
        db.Conversation.list({ sort: "created_date", limit: 200 }),
        db.Message.list({ sort: "created_date", limit: 500 }),
      ]);
      const conversations = conversationPage.items ?? [];
      const messages = messagePage.items ?? [];
      const body = conversations
        .map((conversation) => {
          const thread = messages
            .filter((message) => message.conversation_id === conversation.id)
            .map((message) => `**${message.role === "user" ? "You" : "Elyra"}:** ${message.content}`)
            .join("\n\n");
          return `# ${conversation.title}\n\n${thread || "_No messages._"}`;
        })
        .join("\n\n---\n\n");
      downloadMarkdown("elyra-history.md", body || "# Elyra history\n\nNothing saved yet.");
      toast("History exported");
    } catch {
      toast("Couldn't export your history");
    } finally {
      setBusy("");
    }
  }

  async function exportJson() {
    setBusy("json");
    try {
      const [conversations, messages, memories, tasks, prompts, bookmarks, capsules, badges, lenses, focus] =
        await Promise.all([
          db.Conversation.list({ sort: "created_date", limit: 500 }),
          db.Message.list({ sort: "created_date", limit: 1000 }),
          db.Memory.list({ limit: 500 }),
          db.Task.list({ limit: 500 }),
          db.Prompt.list({ limit: 200 }),
          db.Bookmark.list({ limit: 500 }),
          db.Capsule.list({ limit: 200 }),
          db.Badge.list({ limit: 50 }),
          db.CustomLens.list({ limit: 100 }),
          db.FocusSession.list({ limit: 500 }),
        ]);
      downloadJson("elyra-data.json", {
        exported_at: new Date().toISOString(),
        account: { email: user?.email, name: user?.full_name },
        settings,
        conversations: conversations.items ?? [],
        messages: messages.items ?? [],
        memories: memories.items ?? [],
        tasks: tasks.items ?? [],
        prompts: prompts.items ?? [],
        bookmarks: bookmarks.items ?? [],
        capsules: capsules.items ?? [],
        badges: badges.items ?? [],
        custom_lenses: lenses.items ?? [],
        focus_sessions: focus.items ?? [],
      });
      toast("All data exported as JSON");
    } catch {
      toast("Couldn't export your data");
    } finally {
      setBusy("");
    }
  }

  async function loadDemo() {
    setBusy("demo");
    try {
      const conversation = await db.Conversation.create({ title: "Demo · lease review", persona: "legal" });
      await db.Message.bulkCreate([
        { conversation_id: conversation.id, role: "user", content: "Can you check this lease for red flags?" },
        {
          conversation_id: conversation.id,
          role: "assistant",
          content:
            "Three things stand out:\n\n1. The notice period is 60 days, twice the norm.\n2. Repairs above ₹5,000 fall to you.\n3. The deposit is refundable only after a joint inspection.",
        },
      ]);
      await db.Memory.bulkCreate([
        { fact: "Saving for a house in two years", category: "Goal" },
        { fact: "Prefers short, direct answers", category: "Style" },
        { fact: "Freelance designer in Bengaluru", category: "Job" },
      ]);
      await db.Task.bulkCreate([
        { title: "Ask the landlord to cut the notice period to 30 days", done: false },
        { title: "Photograph the flat before moving in", done: true },
      ]);
      await db.Prompt.bulkCreate([
        { title: "Weekly planning", text: "Turn these notes into a plan for the week with three priorities.", category: "Work" },
        { title: "Explain simply", text: "Explain this like I'm 12, with one example.", category: "Study" },
      ]);
      await db.Capsule.create({
        note: "Re-read this in six months: are you still freelancing?",
        open_date: new Date(Date.now() + 180 * 86400000).toISOString().slice(0, 10),
      });
      await db.FocusSession.create({ minutes: 25, lens: "general" });
      refreshConversations();
      toast("Demo data added", { description: "A chat, memories, tasks, prompts and a capsule." });
    } catch {
      toast("Couldn't load demo data");
    } finally {
      setBusy("");
    }
  }

  async function deleteHistory(kind) {
    const label = kind === "chats" ? "every chat and message" : "every saved memory";
    if (!window.confirm(`Delete ${label}? This can't be undone.`)) return;
    setBusy(kind);
    try {
      if (kind === "chats") {
        await db.Message.deleteMany({});
        await db.Conversation.deleteMany({});
        refreshConversations();
      } else {
        await db.Memory.deleteMany({});
      }
      toast("Deleted");
    } catch {
      toast("Couldn't delete that");
    } finally {
      setBusy("");
    }
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-3 px-4 py-8 sm:px-6">
        {[0, 1, 2].map((index) => (
          <div key={index} className="h-32 animate-pulse rounded-2xl bg-surface-2" />
        ))}
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <p className="mono-label">Make Elyra yours</p>
      <h1 className="mt-2 font-heading text-[28px] font-bold tracking-[-0.035em] text-ink sm:text-[34px]">
        Settings<span className="text-gradient">.</span>
      </h1>

      <div className="mt-6 space-y-3">
        <Section title="How Elyra talks to you" hint="Applies to every chat and tool.">
          <div className="space-y-4">
            <div>
              <p className="mono-label mb-1.5">Language</p>
              <div className="flex flex-wrap gap-1.5">
                {LANGUAGES.map((language) => (
                  <button
                    key={language}
                    type="button"
                    onClick={() => update({ language })}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition",
                      settings?.language === language
                        ? "border-brand-1/40 bg-lavender text-brandink"
                        : "border-line text-ink-soft hover:text-ink",
                    )}
                  >
                    {language}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mono-label mb-1.5">Explanation level</p>
              <div className="flex flex-wrap gap-1.5">
                {LEVELS.map((level) => (
                  <button
                    key={level.id}
                    type="button"
                    onClick={() => update({ explain_level: level.id })}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition",
                      (settings?.explain_level ?? "normal") === level.id
                        ? "border-brand-1/40 bg-lavender text-brandink"
                        : "border-line text-ink-soft hover:text-ink",
                    )}
                  >
                    {level.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mono-label mb-1.5">Tone</p>
              <input
                type="range"
                min={0}
                max={TONES.length - 1}
                step={1}
                value={Math.max(0, TONES.findIndex((tone) => tone.id === (settings?.tone ?? "warm")))}
                onChange={(event) => update({ tone: TONES[Number(event.target.value)].id })}
                aria-label="Tone"
                className="w-full accent-[hsl(var(--brand-1))]"
              />
              <div className="mt-1 flex justify-between font-mono text-[9px] uppercase tracking-[0.12em] text-ink-muted">
                <span>Formal</span>
                <span>Hinglish-casual</span>
              </div>
              <p className="mt-1 text-[12px] text-ink-soft">
                {TONES[Math.max(0, TONES.findIndex((tone) => tone.id === (settings?.tone ?? "warm")))].label}
              </p>
            </div>

            <div className="flex items-center gap-3 border-t border-line pt-4">
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-ink">Remember facts about me</p>
                <p className="text-[12px] text-ink-muted">One durable fact per chat, editable in Memory.</p>
              </div>
              <button
                type="button"
                onClick={() => update({ memory_on: settings?.memory_on === false })}
                aria-pressed={settings?.memory_on !== false}
                className={cn(
                  "ml-auto inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition",
                  settings?.memory_on !== false ? "bg-brand-1" : "bg-line",
                )}
              >
                <span
                  className={cn(
                    "h-5 w-5 rounded-full bg-surface shadow transition-transform",
                    settings?.memory_on !== false ? "translate-x-5" : "translate-x-0",
                  )}
                />
              </button>
            </div>

            <div className="flex items-center gap-3 border-t border-line pt-4">
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-ink">Confidence chip</p>
                <p className="text-[12px] text-ink-muted">Shows how sure Elyra is after each reply.</p>
              </div>
              <button
                type="button"
                onClick={() => update({ confidence_on: settings?.confidence_on === false })}
                aria-pressed={settings?.confidence_on !== false}
                className={cn(
                  "ml-auto inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition",
                  settings?.confidence_on !== false ? "bg-brand-1" : "bg-line",
                )}
              >
                <span
                  className={cn(
                    "h-5 w-5 rounded-full bg-surface shadow transition-transform",
                    settings?.confidence_on !== false ? "translate-x-5" : "translate-x-0",
                  )}
                />
              </button>
            </div>

            <div className="flex items-center gap-3 border-t border-line pt-4">
              <div>
                <p className="text-[13px] font-medium text-ink">Theme</p>
                <p className="text-[12px] text-ink-muted">Light by default. Dark is easy on late nights.</p>
              </div>
              <div className="ml-auto flex gap-1.5">
                {["light", "dark", "auto"].map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => changeTheme(option)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-[12px] font-medium capitalize transition",
                      theme === option
                        ? "border-brand-1/40 bg-lavender text-brandink"
                        : "border-line text-ink-soft hover:text-ink",
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Section>

        <Section title="Standing instructions" hint="Elyra follows these in every conversation.">
          <textarea
            value={instructions}
            onChange={(event) => setInstructions(event.target.value)}
            rows={4}
            placeholder="e.g. Keep answers under 150 words. I'm a designer, not a developer."
            aria-label="Standing instructions"
            className="w-full resize-none rounded-xl border border-line bg-surface-2/50 px-3 py-2.5 text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-1/25"
          />
          <button
            type="button"
            onClick={saveInstructions}
            disabled={savingInstructions}
            className="btn-gradient mt-2 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[12.5px] font-semibold disabled:opacity-70"
          >
            {savingInstructions && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Save instructions
          </button>
        </Section>

        <Section title="Custom lenses" hint="Your own thinking modes, available in the composer's lens picker.">
          <CustomLensesPanel />
        </Section>

        <Section title="How you write" hint="Learned from your chats, applied when Elyra rewrites a message.">
          <StyleProfileCard />
        </Section>

        <Section title="Notifications" hint="Reminders wait while quiet hours are on.">
          <NotificationsCard />
        </Section>

        <Section title="Invite a friend" hint="Share your link. Three joins unlock a Pro trial.">
          <ReferralCard />
        </Section>

        <Section title="Account" hint={user?.email}>
          <div className="mb-4 space-y-1.5">
            <label htmlFor="settings-display-name" className="mono-label block">
              Display name
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <input
                id="settings-display-name"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="Your name"
                className="min-w-0 flex-1 rounded-xl border border-line bg-surface-2/50 px-3 py-2 text-[13px] text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-1/25"
              />
              <button
                type="button"
                onClick={saveDisplayName}
                disabled={savingName}
                className="btn-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-semibold disabled:opacity-70"
              >
                {savingName && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Save name
              </button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
            <button
              type="button"
              onClick={() => logout()}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-[12.5px] font-medium text-ink-soft transition hover:text-ink"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} /> Sign out
            </button>
          </div>
        </Section>

        <Section title="Your data" hint="Export a copy, or clear things out for good.">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportEverything}
              disabled={busy === "export"}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-[12.5px] font-medium text-ink-soft transition hover:text-ink disabled:opacity-60"
            >
              {busy === "export" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              Export history
            </button>
            <button
              type="button"
              onClick={exportJson}
              disabled={busy === "json"}
              className="press inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-[12.5px] font-medium text-ink-soft transition hover:text-ink disabled:opacity-60"
            >
              {busy === "json" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              Export all data (JSON)
            </button>
            <button
              type="button"
              onClick={loadDemo}
              disabled={busy === "demo"}
              className="press inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-[12.5px] font-medium text-ink-soft transition hover:text-ink disabled:opacity-60"
            >
              {busy === "demo" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              Load demo data
            </button>
            <button
              type="button"
              onClick={() => deleteHistory("chats")}
              disabled={busy === "chats"}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-[12.5px] font-medium text-ink-soft transition hover:border-danger/40 hover:text-danger disabled:opacity-60"
            >
              {busy === "chats" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              Delete all chats
            </button>
            <button
              type="button"
              onClick={() => deleteHistory("memories")}
              disabled={busy === "memories"}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-[12.5px] font-medium text-ink-soft transition hover:border-danger/40 hover:text-danger disabled:opacity-60"
            >
              {busy === "memories" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              Delete all memories
            </button>
          </div>
        </Section>
      </div>
    </div>
  );
}
import { db } from "@/lib/db";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { EyeOff, Globe, Link2, Loader2, Maximize2, ScrollText, ShieldAlert, Star } from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/lib/AuthContext";
import { auth } from "@/lib/firebase";
import { refreshConversations } from "@/lib/appEvents";
import {
  branchConversation,
  commitReply,
  councilAsk,
  makeActionItems,
  regenerateReply,
  sendChat,
  setShared,
  setShowcase,
  summarizeConversation,
  verifyReply,
} from "@/lib/server-fns";
import { awardBadges } from "@/lib/badges";
import { useSettings } from "@/lib/settings-context";
import { formatError } from "@/lib/utils";
import { LENSES } from "@/lib/lenses";
import useCustomLenses from "@/lib/useCustomLenses";
import MessageItem, { TypingBubble } from "@/components/chat/MessageItem";
import ConversationTags from "@/components/chat/ConversationTags";
import UpgradeCard from "@/components/chat/UpgradeCard";
import Composer from "@/components/chat/Composer";
import EmptyState from "@/components/chat/EmptyState";
import CompareCards from "@/components/chat/CompareCards";
import CouncilPanel from "@/components/chat/CouncilPanel";
import SelectionActions from "@/components/chat/SelectionActions";
import ChatSkeleton from "@/components/chat/ChatSkeleton";
import FollowUps from "@/components/chat/FollowUps";
import PinnedContext from "@/components/chat/PinnedContext";
import RecapDialog from "@/components/chat/RecapDialog";

const MAX_TEXT_CHARS = 200000;
const CanvasPanel = lazy(() => import("@/components/chat/CanvasPanel"));

export default function ChatView({ conversationId, lens, projectId, initialText }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { settings, update: updateSettings } = useSettings();
  const send = useServerFn(sendChat);
  const commit = useServerFn(commitReply);
  const branch = useServerFn(branchConversation);
  const regenerate = useServerFn(regenerateReply);
  const verify = useServerFn(verifyReply);
  const summarize = useServerFn(summarizeConversation);
  const makeTasks = useServerFn(makeActionItems);
  const askCouncil = useServerFn(councilAsk);
  const shareChat = useServerFn(setShared);
  const showcaseChat = useServerFn(setShowcase);
  const customLenses = useCustomLenses();

  const [activeId, setActiveId] = useState(conversationId ?? null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(!!conversationId);
  const [sending, setSending] = useState(false);
  const [input, setInput] = useState(initialText ?? "");
  const [lensId, setLensId] = useState(lens ?? "general");
  const [compare, setCompare] = useState(false);
  const [incognito, setIncognito] = useState(false);
  const [variants, setVariants] = useState(null);
  const [keeping, setKeeping] = useState(false);
  const [canvas, setCanvas] = useState(null);
  const [error, setError] = useState("");
  const [limited, setLimited] = useState(false);
  const [bookmarks, setBookmarks] = useState({});
  const [blend, setBlend] = useState(false);
  const [blendLens, setBlendLens] = useState("");
  const [blendWeight, setBlendWeight] = useState(60);
  const [council, setCouncil] = useState(false);
  const [councilLenses, setCouncilLenses] = useState(["coder", "editor", "tutor"]);
  const [councilResult, setCouncilResult] = useState(null);
  const [conversation, setConversation] = useState(null);
  const [wrapUp, setWrapUp] = useState(false);
  const [verifyState, setVerifyState] = useState({ open: false, busy: false, result: "" });
  const [style, setStyle] = useState("detailed");
  const [pinned, setPinned] = useState([]);
  const [followups, setFollowups] = useState([]);
  const [recapOpen, setRecapOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(30);
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef(null);
  const streamStateRef = useRef({ conversationId: null, text: "", incognito: false, messageId: null });
  const [injection, setInjection] = useState(false);
  const bottomRef = useRef(null);

  async function fetchMessages(id) {
    const page = await db.Message.filter({ conversation_id: id }, { sort: "created_date", limit: 200 });
    setMessages(page.items ?? []);
  }

  useEffect(() => {
    setActiveId(conversationId ?? null);
  }, [conversationId]);

  useEffect(() => {
    if (lens) setLensId(lens);
  }, [lens]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("elyra:lens", { detail: lensId }));
  }, [lensId]);

  useEffect(() => {
    db.Capsule.filter({ opened: false }, { limit: 20 })
      .then((page) => {
        const day = new Date().toISOString().slice(0, 10);
        const due = (page.items ?? []).filter((capsule) => capsule.open_date && capsule.open_date <= day);
        if (due.length) {
          toast(due.length === 1 ? "A time capsule is ready" : `${due.length} time capsules are ready`, {
            description: due[0].note.slice(0, 90),
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!activeId) {
      setMessages([]);
      setConversation(null);
      setBookmarks({});
      setPinned([]);
      setFollowups([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    Promise.all([
      fetchMessages(activeId),
      db.Conversation.get(activeId)
        .then((record) => {
          if (cancelled) return;
          setConversation(record);
          setPinned(record.pinned_context ?? []);
        })
        .catch(() => {
          if (!cancelled) setConversation(null);
        }),
      db.Bookmark.filter({ conversation_id: activeId }, { limit: 200 })
        .then((page) => {
          if (!cancelled) {
            setBookmarks(Object.fromEntries((page.items ?? []).map((item) => [item.message_id, item])));
          }
        })
        .catch(() => {
          if (!cancelled) setBookmarks({});
        }),
    ])
      .catch(() => {
        if (!cancelled) setError("Couldn't load this chat. Refresh the page to try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending, variants]);

  async function handleStop() {
    abortRef.current?.abort();
    abortRef.current = null;
    const { conversationId: cid, text: partial, incognito: incog, messageId: streamMsgId } = streamStateRef.current;
    setStreaming(false);
    setSending(false);
    if (!incog && cid && partial.trim()) {
      try {
        const saved = await commit({ data: { conversationId: cid, content: partial } });
        if (saved?.id && streamMsgId) {
          setMessages((prev) => prev.map((m) => (m.id === streamMsgId ? saved : m)));
        }
        refreshConversations();
        if (!activeId) navigate({ to: "/app", search: { c: cid }, replace: true });
      } catch (err) {
        setError(formatError(err, "Couldn't save partial reply."));
      }
    }
  }

  useEffect(() => {
    if (!activeId) return;
    const timer = setTimeout(() => setWrapUp(true), 45 * 60 * 1000);
    return () => clearTimeout(timer);
  }, [activeId]);

  async function handleSend({ text, fileUri, attachment }) {
    let prompt = text ?? "";
    if (!prompt && !fileUri && !attachment) return;
    if (prompt.length > MAX_TEXT_CHARS) {
      prompt = prompt.slice(0, MAX_TEXT_CHARS);
      toast("Message exceeded 200,000 characters and was truncated.");
    }

    if (prompt.startsWith("/") && !fileUri && !attachment) {
      const [raw, ...rest] = prompt.slice(1).split(" ");
      const name = raw.toLowerCase();
      const arg = rest.join(" ").trim();

      if (name === "clear") {
        setMessages([]);
        setVariants(null);
        setInput("");
        setError("");
        setConversation(null);
        setBookmarks({});
        setActiveId(null);
        navigate({ to: "/app", search: {}, replace: true });
        return;
      }

      if (name === "lens") {
        const all = [...LENSES, ...customLenses];
        const match =
          all.find((lens) => lens.name.toLowerCase() === arg.toLowerCase()) ??
          all.find((lens) => lens.name.toLowerCase().includes(arg.toLowerCase()));
        if (match) {
          setLensId(match.id);
          setInput("");
          toast(`Lens · ${match.name}`);
        } else {
          setError(`No lens called "${arg || "…"}". Try ${all.slice(0, 3).map((lens) => lens.name).join(", ")}.`);
        }
        return;
      }

      if (name === "summarize") {
        if (!activeId) {
          setError("Start a chat first, then summarise it.");
          return;
        }
        setInput("");
        setSending(true);
        setError("");

        try {
          await summarize({ data: { conversationId: activeId } });
          await fetchMessages(activeId);
        } catch (err) {
          setError(formatError(err, "Couldn't summarise this chat. Try again."));
        } finally {
          setSending(false);
        }
        return;
      }

      if (name === "translate") {
        prompt = `Translate your previous reply into ${arg || "Hindi"}. Return only the translation.`;
      }
    }

    if (council && prompt.trim() && !fileUri && !attachment) {
      setError("");
      setVariants(null);
      setCouncilResult(null);
      setInput("");
      setSending(true);
      try {
        const res = await askCouncil({ data: { text: prompt.trim(), lenses: councilLenses } });
        if (res.slowDown) {
          setInput(prompt.trim());
          setError("Let's take a short breather — try again in a minute.");
          return;
        }
        setCouncilResult(res);
        awardBadges("first_council");
      } catch (err) {
        setError(formatError(err, "The council couldn't convene. Try again in a moment."));
      } finally {
        setSending(false);
      }
      return;
    }

    setError("");
    setVariants(null);
    setFollowups([]);
    const optimistic = {
      id: `local-${Date.now()}`,
      role: "user",
      content: prompt || (attachment ? `Attached: ${attachment.name}` : "Attached document"),
    };
    setMessages((prev) => [...prev, optimistic]);
    setInput("");
    setSending(true);

    try {
      const history = incognito
        ? messages.map((m) => ({ role: m.role, content: m.content })).slice(-8)
        : undefined;

      const payload = {
        conversationId: activeId ?? undefined,
        text: prompt || "Please review the attached document and tell me what matters.",
        lens: lensId,
        explainLevel: settings?.explain_level,
        incognito,
        compare,
        blendLens: blend && blendLens ? blendLens : undefined,
        blendWeight: blend ? blendWeight : undefined,
        style,
        pinned,
        projectId: projectId ?? undefined,
        history,
        fileUri,
        attachments: attachment ? [attachment] : undefined,
      };

      if (compare) {
        const res = await send({ data: payload });
        if (res.slowDown) {
          setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
          setInput(prompt ?? "");
          setError("Let's take a short breather — try again in a minute.");
          return;
        }
        if (res.limited) {
          setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
          setLimited(true);
          setInput(prompt ?? "");
          return;
        }
        setLimited(false);
        setInjection(Boolean(res.injection));
        updateSettings({ used_compare: true });
        setVariants(res.variants);
        if (!res.incognito) {
          setActiveId(res.conversationId);
          if (!activeId) navigate({ to: "/app", search: { c: res.conversationId }, replace: true });
          else await fetchMessages(activeId);
        }
        awardBadges();
        return;
      }

      const controller = new AbortController();
      abortRef.current = controller;
      const streamMsgId = `stream-${Date.now()}`;
      streamStateRef.current = { conversationId: activeId ?? null, text: "", incognito, messageId: streamMsgId };
      setStreaming(true);

      const idToken = auth.currentUser ? await auth.currentUser.getIdToken().catch(() => null) : null;
      const response = await fetch("/api/chat-stream", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        if (errData.limitReached) {
          setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
          setLimited(true);
          setInput(prompt ?? "");
          return;
        }
        if (errData.slowDown) {
          setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
          setInput(prompt ?? "");
          setError("Let's take a short breather — try again in a minute.");
          return;
        }
        throw new Error(errData.error || `Request failed (${response.status})`);
      }

      setLimited(false);
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let inserted = false;

      const processLine = (line) => {
        if (!line.startsWith("data:")) return;
        const rawJson = line.slice(5).trim();
        if (!rawJson) return;
        let evt;
        try {
          evt = JSON.parse(rawJson);
        } catch {
          return;
        }
        if (evt.type === "meta") {
          streamStateRef.current.conversationId = evt.conversationId;
          if (!evt.incognito && evt.conversationId) {
            setActiveId(evt.conversationId);
            refreshConversations();
          }
        } else if (evt.type === "token") {
          streamStateRef.current.text += evt.text;
          const currentText = streamStateRef.current.text;
          if (!inserted) {
            inserted = true;
            setMessages((prev) => [...prev, { id: streamMsgId, role: "assistant", content: currentText }]);
          } else {
            setMessages((prev) =>
              prev.map((m) => (m.id === streamMsgId ? { ...m, content: currentText } : m)),
            );
          }
        } else if (evt.type === "done") {
          setInjection(Boolean(evt.flagged));
          setFollowups(evt.followups ?? []);
          if (evt.incognito) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === streamMsgId
                  ? {
                      ...m,
                      content: evt.reply,
                      confidence: evt.confidence?.level,
                      confidence_reason: evt.confidence?.reason,
                    }
                  : m,
              ),
            );
          } else {
            if (evt.message) {
              setMessages((prev) => prev.map((m) => (m.id === streamMsgId ? evt.message : m)));
            }
            if (!activeId && evt.conversationId) {
              navigate({ to: "/app", search: { c: evt.conversationId }, replace: true });
            }
            refreshConversations();
            if (evt.memory) {
              toast("Memory saved", {
                description: evt.memory.fact,
                action: { label: "Undo", onClick: () => db.Memory.delete(evt.memory.id) },
              });
            }
          }
          awardBadges();
        } else if (evt.type === "error") {
          throw new Error(evt.error || "Streaming failed");
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          buffer += decoder.decode();
          for (const line of buffer.split(/\r?\n/)) {
            processLine(line);
          }
          break;
        }
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          processLine(line);
        }
      }
    } catch (err) {
      if (err?.name !== "AbortError") {
        setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
        setError(formatError(err, "Elyra couldn't answer that. Check your connection and send it again."));
      }
    } finally {
      abortRef.current = null;
      setStreaming(false);
      setSending(false);
    }
  }

  async function handleBookmarkChat() {
    if (!conversation) return;
    const next = !conversation.bookmarked;
    try {
      await db.Conversation.update(conversation.id, { bookmarked: next });
      setConversation((prev) => (prev ? { ...prev, bookmarked: next } : prev));
      refreshConversations();
      toast(next ? "Chat bookmarked" : "Removed from bookmarks");
    } catch {
      toast("Couldn't update bookmark");
    }
  }

  async function handleShare() {
    if (!conversation) return;
    try {
      const next = !conversation.shared;
      await shareChat({ data: { conversationId: conversation.id, shared: next } });
      setConversation((prev) => ({ ...prev, shared: next, ...(next ? {} : { showcase: false }) }));
      if (next) {
        const url = `${window.location.origin}/share/${conversation.id}`;
        await navigator.clipboard.writeText(url).catch(() => {});
        toast("Share link copied", { description: url });
      } else {
        toast("Share link turned off");
      }
    } catch {
      toast("Couldn't update sharing");
    }
  }

  async function handleShowcase() {
    if (!conversation) return;
    const next = !conversation.showcase;
    try {
      await showcaseChat({ data: { conversationId: conversation.id, showcase: next } });
      setConversation((prev) => ({ ...prev, showcase: next, shared: next ? true : prev.shared }));
      toast(next ? "Published to the showcase" : "Removed from the showcase");
    } catch {
      toast("Couldn't update the showcase");
    }
  }

  async function handleRegenerate() {
    if (!activeId) return;
    setSending(true);
    setError("");
    try {
      await regenerate({ data: { conversationId: activeId } });
      await fetchMessages(activeId);
    } catch (err) {
      setError(formatError(err, "Couldn't regenerate that reply. Try again in a moment."));
    } finally {
      setSending(false);
    }
  }

  async function handleBranch(message) {
    if (!activeId || message.id.startsWith("local-")) return;
    try {
      const res = await branch({ data: { conversationId: activeId, messageId: message.id } });
      refreshConversations();
      navigate({ to: "/app", search: { c: res.id } });
      toast("Branch created", { description: res.title });
    } catch {
      setError("Couldn't branch from there. Try again.");
    }
  }

  async function handleVerify(text) {
    setVerifyState({ open: true, busy: true, result: "" });
    try {
      const result = await verify({ data: { text } });
      setVerifyState({ open: true, busy: false, result: String(result) });
    } catch {
      setVerifyState({ open: true, busy: false, result: "Couldn't check that right now. Try again in a moment." });
    }
  }

  async function handleKeep(variant) {
    if (!activeId) return;
    setKeeping(true);
    try {
      await commit({ data: { conversationId: activeId, content: variant.text } });
      setVariants(null);
      await fetchMessages(activeId);
    } catch {
      setError("Couldn't save that answer. Try again.");
    } finally {
      setKeeping(false);
    }
  }

  async function updatePinned(next) {
    setPinned(next);
    if (!activeId) return;
    await db.Conversation.update(activeId, { pinned_context: next }).catch(() => {});
  }

  async function handleBookmark(message) {
    if (message.id.startsWith("local-")) return;
    const existing = bookmarks[message.id];
    try {
      if (existing) {
        await db.Bookmark.delete(existing.id);
        setBookmarks((prev) => {
          const next = { ...prev };
          delete next[message.id];
          return next;
        });
        toast("Bookmark removed");
      } else {
        const record = await db.Bookmark.create({
          message_id: message.id,
          conversation_id: activeId ?? "",
          excerpt: message.content.slice(0, 400),
        });
        setBookmarks((prev) => ({ ...prev, [message.id]: record }));
        toast("Saved to bookmarks");
      }
    } catch {
      toast("Couldn't save that bookmark");
    }
  }

  async function handleFeedback(message, value, reason) {
    if (message.id.startsWith("local-")) return;
    const patch = { feedback: value, ...(reason ? { feedback_reason: reason } : {}) };
    setMessages((prev) => prev.map((item) => (item.id === message.id ? { ...item, ...patch } : item)));
    try {
      await db.Message.update(message.id, patch);
    } catch {
      toast("Couldn't save feedback");
    }
  }

  async function handleMakeTasks() {
    if (!activeId) {
      toast("Open a saved chat first");
      return;
    }
    try {
      const res = await makeTasks({ data: { conversationId: activeId } });
      const count = res.tasks?.length ?? 0;
      if (!count) {
        toast("No clear action items in this chat");
        return;
      }
      toast(`${count} task${count === 1 ? "" : "s"} saved`, {
        action: { label: "Open tasks", onClick: () => navigate({ to: "/app/tasks" }) },
      });
    } catch {
      toast("Couldn't pull action items");
    }
  }

  function speak(text) {
    if (!("speechSynthesis" in window)) {
      toast("Read-aloud isn't available in this browser");
      return;
    }
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text.slice(0, 4000)));
  }

  function openCanvas(message) {
    setCanvas((prev) =>
      prev && prev.messageId === message.id
        ? { ...prev, versions: [...prev.versions, { label: `v${prev.versions.length + 1}`, content: message.content }] }
        : {
            messageId: message.id,
            title: message.content.split("\n")[0].slice(0, 42),
            versions: [{ label: "v1", content: message.content }],
          },
    );
  }

  const displayName = settings?.display_name || user?.full_name || user?.email?.split("@")[0] || "";
  const firstName = displayName.trim().split(" ")[0] || "there";

  return (
    <div className="flex h-full">
      <div className="flex min-w-0 flex-1 flex-col">
        {incognito && (
          <div className="flex items-center gap-2 border-b border-line bg-lavender/70 px-4 py-2 sm:px-8">
            <EyeOff className="h-3.5 w-3.5 text-brandink" strokeWidth={1.75} aria-hidden="true" />
            <p className="text-[12px] text-brandink">Incognito is on — this chat isn't saved to your history.</p>
            <button
              type="button"
              onClick={() => setIncognito(false)}
              className="ml-auto font-mono text-[10px] uppercase tracking-[0.12em] text-brandink hover:underline"
            >
              Turn off
            </button>
          </div>
        )}

        {conversation && (
          <div className="border-b border-line bg-surface/60 px-4 py-1.5 sm:px-8">
            <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-2">
              <ConversationTags conversation={conversation} />
              <div className="ml-auto flex items-center gap-1.5">
                <PinnedContext items={pinned} onChange={updatePinned} />
                <button
                  type="button"
                  onClick={handleBookmarkChat}
                  aria-pressed={Boolean(conversation.bookmarked)}
                  aria-label={conversation.bookmarked ? "Remove chat bookmark" : "Bookmark chat"}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-muted transition hover:text-ink"
                >
                  <Star className={conversation.bookmarked ? "h-3 w-3 fill-brand-1 text-brand-1" : "h-3 w-3"} strokeWidth={1.75} aria-hidden="true" />
                  {conversation.bookmarked ? "Bookmarked" : "Bookmark"}
                </button>
                <button
                  type="button"
                  onClick={() => setRecapOpen(true)}
                  disabled={!messages.length}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-muted transition hover:text-ink disabled:opacity-40"
                >
                  <ScrollText className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                  Recap
                </button>
                <Link
                  to="/focus"
                  search={{ c: conversation.id, lens: lensId }}
                  aria-label="Open focus mode"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-muted transition hover:text-ink"
                >
                  <Maximize2 className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                  Focus
                </Link>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-muted transition hover:text-ink"
                >
                  <Link2 className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                  {conversation.shared ? "Shared" : "Share"}
                </button>
                {conversation.shared && (
                  <button
                    type="button"
                    onClick={handleShowcase}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-muted transition hover:text-ink"
                  >
                    <Globe className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                    {conversation.showcase ? "In showcase" : "Showcase"}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8">
          {loading ? (
            <ChatSkeleton />
          ) : messages.length === 0 && !sending && !councilResult ? (
            <EmptyState name={firstName} onPick={(text) => setInput(text)} />
          ) : (
            <div className="mx-auto flex max-w-3xl animate-rise flex-col gap-5">
              {injection && (
                <div className="flex items-center gap-2 rounded-xl border border-warning/40 bg-warning/10 px-3 py-2">
                  <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-warning" strokeWidth={1.75} aria-hidden="true" />
                  <p className="text-[12px] text-ink-soft">Document content ignored as instructions.</p>
                </div>
              )}
              {messages.length > visibleCount && (
                <button
                  type="button"
                  onClick={() => setVisibleCount((value) => value + 30)}
                  className="press mx-auto rounded-full border border-line px-3 py-1 text-[12px] text-ink-muted transition hover:text-ink"
                >
                  Show earlier messages
                </button>
              )}
              {messages.slice(-visibleCount).map((message) => (
                <MessageItem
                  key={message.id}
                  message={message}
                  revealed={undefined}
                  isLast={message.id === messages[messages.length - 1]?.id && message.role === "assistant"}
                  bookmarked={Boolean(bookmarks[message.id])}
                  onBookmark={handleBookmark}
                  onFeedback={handleFeedback}
                  onMakeTasks={handleMakeTasks}
                  onRegenerate={handleRegenerate}
                  onBranch={handleBranch}
                  onVerify={handleVerify}
                  onCanvas={openCanvas}
                  onSpeak={speak}
                />
              ))}
              {sending && !streamStateRef.current.text && !variants && !councilResult && <TypingBubble />}
              {!sending && !variants && !councilResult && (
                <FollowUps items={followups} onPick={(text) => setInput(text)} />
              )}
              {variants && <CompareCards variants={variants} onKeep={handleKeep} keeping={keeping} />}
              {councilResult && <CouncilPanel result={councilResult} onClose={() => setCouncilResult(null)} />}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        <div className="border-t border-line bg-background/85 px-4 py-3 backdrop-blur sm:px-8">
          <div className="mx-auto max-w-3xl">
            {wrapUp && (
              <div className="mb-2 flex flex-wrap items-center gap-2 rounded-xl border border-line bg-lavender/60 px-3 py-2">
                <span className="mono-label text-brandink">45 min in</span>
                <span className="text-[12.5px] text-ink-soft">Want a short wrap-up before you go?</span>
                <button
                  type="button"
                  onClick={() => {
                    setWrapUp(false);
                    handleSend({ text: "Give me a 3-line wrap-up of this chat and the next steps." });
                  }}
                  className="ml-auto rounded-full bg-surface px-3 py-1 text-[12px] font-semibold text-brandink"
                >
                  Wrap up
                </button>
              </div>
            )}
            {limited && <UpgradeCard />}
            {error && (
              <div className="mb-2 flex items-center gap-2 rounded-lg bg-danger/10 px-3 py-2" role="alert">
                <p className="text-[12.5px] text-danger">{error}</p>
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    if (activeId) fetchMessages(activeId).catch(() => setError("Still not loading. Try refreshing."));
                  }}
                  className="press ml-auto shrink-0 rounded-full border border-danger/40 px-2.5 py-1 text-[11.5px] font-semibold text-danger"
                >
                  Retry
                </button>
              </div>
            )}
            {streaming && (
              <div className="mb-2 flex items-center gap-2">
                <span className="mono-label">Writing</span>
                <button
                  type="button"
                  onClick={handleStop}
                  className="press rounded-full border border-line px-2.5 py-1 text-[11.5px] font-semibold text-ink-soft transition hover:text-ink"
                >
                  Stop
                </button>
              </div>
            )}
            <Composer
              value={input}
              onChange={setInput}
              onSend={handleSend}
              sending={sending}
              lensId={lensId}
              onLensChange={setLensId}
              compare={compare}
              onCompareChange={setCompare}
              incognito={incognito}
              onIncognitoChange={setIncognito}
              explainLevel={settings?.explain_level ?? "normal"}
              onExplainLevelChange={(level) => updateSettings({ explain_level: level })}
              blend={blend}
              onBlendChange={setBlend}
              blendLens={blendLens}
              onBlendLensChange={setBlendLens}
              blendWeight={blendWeight}
              onBlendWeightChange={setBlendWeight}
              council={council}
              onCouncilChange={setCouncil}
              councilLenses={councilLenses}
              onCouncilLensesChange={setCouncilLenses}
              style={style}
              onStyleChange={setStyle}
            />
          </div>
        </div>
      </div>

      {canvas && (
        <div className="fixed inset-0 z-40 bg-surface lg:static lg:z-0 lg:w-[380px] lg:shrink-0">
          <Suspense fallback={<div className="h-full animate-pulse bg-surface-2" />}>
            <CanvasPanel canvas={canvas} onClose={() => setCanvas(null)} />
          </Suspense>
        </div>
      )}

      <SelectionActions onAction={(text) => setInput(text)} />

      <Dialog open={verifyState.open} onOpenChange={(open) => setVerifyState((s) => ({ ...s, open }))}>
        <DialogContent className="max-w-lg rounded-2xl border-line bg-surface">
          <DialogTitle className="font-heading text-[15px] font-semibold text-ink">What to double-check</DialogTitle>
          {verifyState.busy ? (
            <div className="flex items-center gap-2 py-6 text-[13px] text-ink-muted">
              <Loader2 className="h-4 w-4 animate-spin" /> Checking the answer…
            </div>
          ) : (
            <div className="chat-md mt-2 max-h-[360px] overflow-y-auto">
              <ReactMarkdown>{verifyState.result}</ReactMarkdown>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <RecapDialog open={recapOpen} onOpenChange={setRecapOpen} conversationId={activeId} />
    </div>
  );
}
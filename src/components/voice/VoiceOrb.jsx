import { useServerFn } from "@tanstack/react-start";
import { Loader2, Mic, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { quickAsk } from "@/lib/server-fns";
import { cn } from "@/lib/utils";

const LANGS = [
  { id: "auto", label: "Auto" },
  { id: "English", label: "English" },
  { id: "Hindi", label: "हिन्दी" },
  { id: "Hinglish", label: "Hinglish" },
];

function detect(text) {
  if (/[\u0900-\u097F]/.test(text)) return "Hindi";
  if (/\b(hai|nahi|kya|mujhe|mera|acha|thik|batao|karo|kaise)\b/i.test(text)) return "Hinglish";
  return "English";
}

export default function VoiceOrb() {
  const ask = useServerFn(quickAsk);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [reply, setReply] = useState("");
  const [lang, setLang] = useState("auto");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const recognition = useRef(null);
  const active = useRef(false);

  useEffect(() => {
    return () => {
      active.current = false;
      recognition.current?.abort?.();
      window.speechSynthesis?.cancel();
    };
  }, []);

  function speak(text, language) {
    if (!("speechSynthesis" in window)) return;
    const utterance = new SpeechSynthesisUtterance(text.slice(0, 1200));
    utterance.lang = language === "Hindi" ? "hi-IN" : "en-IN";
    utterance.onend = () => {
      if (active.current) listen();
    };
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  async function answer(text) {
    setBusy(true);
    setError("");
    active.current = true;
    try {
      const res = await ask({ data: { question: text, lens: "general" } });
      const spoken = String(res);
      setReply(spoken);
      speak(spoken, lang === "auto" ? detect(text) : lang);
    } catch {
      active.current = false;
      setError("That didn't come through. Tap the orb to try again.");
    } finally {
      setBusy(false);
    }
  }

  function listen() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      setError("Voice mode needs Chrome, Edge or Safari.");
      return;
    }
    window.speechSynthesis?.cancel();
    const instance = new Recognition();
    instance.lang = lang === "English" ? "en-IN" : "hi-IN";
    instance.interimResults = true;
    instance.continuous = false;
    instance.onresult = (event) => {
      const text = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join(" ")
        .trim();
      setTranscript(text);
      if (event.results[event.results.length - 1].isFinal) {
        active.current = false;
        setListening(false);
        instance.stop();
        if (text) answer(text);
      }
    };
    instance.onerror = () => {
      active.current = false;
      setListening(false);
      setError("I couldn't hear that. Check the microphone and tap the orb.");
    };
    instance.onend = () => {
      if (!active.current) setListening(false);
    };
    recognition.current = instance;
    active.current = true;
    setTranscript("");
    setReply("");
    setError("");
    setListening(true);
    instance.start();
  }

  function stop() {
    active.current = false;
    setListening(false);
    recognition.current?.stop?.();
    window.speechSynthesis?.cancel();
  }

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-8rem)] w-full max-w-xl flex-col items-center justify-center px-4 py-8 text-center">
      <p className="mono-label">Hands-free</p>
      <h1 className="mt-2 font-heading text-[28px] font-bold tracking-[-0.035em] text-ink sm:text-[34px]">
        Voice orb<span className="text-gradient">.</span>
      </h1>
      <p className="mt-2 text-[13px] text-ink-soft">Speak. Elyra listens, answers out loud, then listens again.</p>

      <div className="mt-6 flex gap-1">
        {LANGS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLang(item.id)}
            aria-pressed={lang === item.id}
            className={cn(
              "rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition",
              lang === item.id
                ? "border-brand-1/40 bg-lavender text-brandink"
                : "border-line text-ink-muted hover:text-ink",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={listening || busy ? stop : listen}
        aria-label={listening ? "Stop listening" : "Start listening"}
        className="press relative mt-8 inline-flex h-40 w-40 items-center justify-center rounded-full bg-gradient-to-br from-brand-1 via-brand-2 to-brand-3 text-white shadow-[0_18px_50px_rgba(109,74,255,0.35)]"
      >
        {listening && (
          <>
            <span className="absolute inset-0 animate-ping rounded-full bg-brand-1/30" />
            <span className="absolute -inset-3 rounded-full border border-brand-1/30" />
          </>
        )}
        {busy ? (
          <Loader2 className="h-10 w-10 animate-spin" />
        ) : listening ? (
          <Square className="h-9 w-9" fill="currentColor" strokeWidth={0} />
        ) : (
          <Mic className="h-10 w-10" strokeWidth={1.75} />
        )}
      </button>

      <p className="mono-label mt-4">
        {busy ? "Thinking" : listening ? "Listening" : "Tap to speak"}
      </p>

      {error && <p className="mt-3 rounded-lg bg-danger/10 px-3 py-2 text-[12.5px] text-danger">{error}</p>}

      {transcript && (
        <div className="panel mt-4 w-full p-3 text-left">
          <p className="mono-label">You said</p>
          <p className="mt-1 text-[13.5px] text-ink">{transcript}</p>
        </div>
      )}

      {reply && (
        <div className="panel mt-2 w-full p-3 text-left">
          <p className="mono-label">Elyra</p>
          <p className="mt-1 max-h-56 overflow-y-auto text-[13.5px] leading-relaxed text-ink-soft">{reply}</p>
        </div>
      )}
    </div>
  );
}
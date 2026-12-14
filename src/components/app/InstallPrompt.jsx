import { Download, X } from "lucide-react";
import { useEffect, useState } from "react";

const DISMISSED = "elyra-install-dismissed";

export default function InstallPrompt() {
  const [event, setEvent] = useState(null);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    if (window.localStorage.getItem(DISMISSED)) return;
    const handler = (promptEvent) => {
      promptEvent.preventDefault();
      setEvent(promptEvent);
      setHidden(false);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (hidden || !event) return null;

  function dismiss() {
    window.localStorage.setItem(DISMISSED, "1");
    setHidden(true);
  }

  async function install() {
    event.prompt();
    await event.userChoice.catch(() => {});
    window.localStorage.setItem("elyra-installed", "1");
    setHidden(true);
  }

  return (
    <div className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-line bg-surface/95 px-3 py-2 shadow-lg backdrop-blur">
      <button
        type="button"
        onClick={install}
        className="press inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-ink"
      >
        <Download className="h-3.5 w-3.5" strokeWidth={1.9} aria-hidden="true" />
        Install Elyra
      </button>
      <button type="button" onClick={dismiss} aria-label="Dismiss install prompt" className="text-ink-muted hover:text-ink">
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
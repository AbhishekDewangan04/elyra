import { createFileRoute } from "@tanstack/react-router";
import VoiceOrb from "@/components/voice/VoiceOrb";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authed/app/voice")({
  ssr: false,
  head: () => pageMeta({ title: "Voice orb", description: "Talk to Elyra hands-free, in English, Hindi or Hinglish." }),
  component: VoiceOrb,
});
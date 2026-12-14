import { createFileRoute } from "@tanstack/react-router";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop stop-color="#6D4AFF"/>
      <stop offset=".5" stop-color="#C13CC8"/>
      <stop offset="1" stop-color="#FF4D8D"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="url(#g)"/>
  <path d="M292 76 140 292h104l-16 148 152-216H276l16-148z" fill="#fff"/>
</svg>`;

export const Route = createFileRoute("/api/icon")({
  server: {
    handlers: {
      GET: async () =>
        new Response(svg, {
          headers: { "content-type": "image/svg+xml", "cache-control": "public, max-age=86400" },
        }),
    },
  },
});
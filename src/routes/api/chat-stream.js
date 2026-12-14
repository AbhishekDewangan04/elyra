import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { extractCandidateText, streamGemini } from "@/lib/ai.server";
import { requireUserRoute } from "@/lib/auth-middleware";
import {
  FILE_SAFETY,
  FREE_DAILY_LIMIT,
  MAX_HISTORY,
  STYLES,
  SUMMARY_TRIGGER,
  buildPrompt,
  buildSystem,
  extractMemory,
  feedbackHint,
  loadMemories,
  loadSettings,
  looksLikeInjection,
  rateConfidence,
  resolveLens,
  startOfDayIso,
  stripMarker,
  suggestFollowups,
  summarizeOlder,
  titleFrom,
  tooFast,
} from "@/lib/chat-helpers.server";
import { db } from "@/lib/db";

const AttachmentSchema = z.object({
  name: z.string().max(260),
  mimeType: z.string().max(120),
  data: z.string().max(15_000_000),
});

const BodySchema = z.object({
  conversationId: z.string().optional(),
  text: z.string().min(1).max(200000),
  lens: z.string().max(60).optional(),
  explainLevel: z.enum(["simple", "normal", "expert"]).optional(),
  incognito: z.boolean().optional(),
  blendLens: z.string().max(60).optional(),
  blendWeight: z.number().min(0).max(100).optional(),
  style: z.enum(["short", "detailed", "steps", "eli12"]).optional(),
  pinned: z.array(z.string().max(500)).max(12).optional(),
  projectId: z.string().optional(),
  fileUri: z.string().max(500).optional(),
  attachments: z.array(AttachmentSchema).max(4).optional(),
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(200000) }))
    .max(MAX_HISTORY)
    .optional(),
});

function sseLine(obj) {
  return `data: ${JSON.stringify(obj)}\n\n`;
}

export const Route = createFileRoute("/api/chat-stream")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ request, context }) => {
        try {
          const parsed = BodySchema.safeParse(await request.json());
          if (!parsed.success) {
            return Response.json({ error: "Invalid chat request" }, { status: 400 });
          }
          const data = parsed.data;
          const serverDb = db.forServer(context);
          const [settings, memories] = await Promise.all([loadSettings(serverDb), loadMemories(serverDb)]);

          if (settings?.plan !== "pro") {
            const used = await serverDb.Message.count({
              role: "user",
              created_date: { $gte: startOfDayIso() },
            });
            if (used >= FREE_DAILY_LIMIT) {
              return Response.json(
                { error: "Daily Free limit reached (30 messages/day).", limitReached: true },
                { status: 429 },
              );
            }
          }

          if (await tooFast(serverDb)) {
            return Response.json({ error: "Slow down — too many messages in a minute.", slowDown: true }, { status: 429 });
          }

          let conversation = null;
          let history = [];
          let summary = "";

          if (!data.incognito) {
            if (data.conversationId) {
              conversation = await serverDb.Conversation.get(data.conversationId);
              const page = await serverDb.Message.filter(
                { conversation_id: conversation.id },
                { sort: "created_date", limit: 200 },
              );
              const all = page.items ?? [];
              if (all.length > SUMMARY_TRIGGER) summary = await summarizeOlder(serverDb, conversation, all);
              else summary = conversation.summary ?? "";
              history = all.slice(-MAX_HISTORY).map((m) => ({ role: m.role, content: m.content }));
            } else {
              conversation = await serverDb.Conversation.create({
                title: titleFrom(data.text),
                persona: data.lens ?? "general",
                project_id: data.projectId ?? "",
                incognito: false,
              });
            }
            await serverDb.Message.create({
              conversation_id: conversation.id,
              role: "user",
              content: data.text,
            });
          } else {
            history = data.history ?? [];
          }

          let project = null;
          if (conversation?.project_id) {
            project = await serverDb.Project.get(conversation.project_id).catch(() => null);
          }

          const hasAttachments = Boolean(data.attachments?.length || data.fileUri);
          const primary = await resolveLens(serverDb, data.lens ?? conversation?.persona ?? "general");
          const secondary = data.blendLens ? await resolveLens(serverDb, data.blendLens) : null;
          const hint = await feedbackHint(serverDb);
          const system = [
            buildSystem({
              lensId: primary.lensId,
              customPrompt: primary.customPrompt,
              secondary: secondary?.customPrompt || (secondary ? secondary.name : ""),
              weight: data.blendWeight,
              explainLevel: data.explainLevel,
              settings,
              project,
              memories: settings?.memory_on === false ? [] : memories,
            }),
            data.pinned?.length ? `Pinned context:\n${data.pinned.map((line) => `- ${line}`).join("\n")}` : "",
            hint,
            hasAttachments ? FILE_SAFETY : "",
          ]
            .filter(Boolean)
            .join("\n\n");

          const styleNote = data.style && STYLES[data.style] ? `\n\n${STYLES[data.style]}` : "";
          const prompt = `${buildPrompt({ system, summary, history, userText: data.text })}${styleNote}`;
          const file_urls = data.fileUri ? [data.fileUri] : undefined;

          const geminiRes = await streamGemini(
            { prompt, file_urls, attachments: data.attachments },
            request.signal,
          );
          const reader = geminiRes.body.getReader();
          const encoder = new TextEncoder();
          const decoder = new TextDecoder();

          const stream = new ReadableStream({
            async start(controller) {
              controller.enqueue(
                encoder.encode(
                  sseLine({
                    type: "meta",
                    conversationId: conversation?.id ?? null,
                    title: conversation?.title ?? "Incognito chat",
                    incognito: !!data.incognito,
                  }),
                ),
              );

              let buffer = "";
              let fullRaw = "";

              function processLine(line) {
                if (!line.startsWith("data:")) return;
                const rawJson = line.slice(5).trim();
                if (!rawJson || rawJson === "[DONE]") return;
                try {
                  const parsedChunk = JSON.parse(rawJson);
                  const candidate = parsedChunk?.candidates?.[0];
                  if (import.meta.env.DEV && candidate?.finishReason === "MAX_TOKENS") {
                    console.warn("[chat-stream] Gemini hit MAX_TOKENS");
                  }
                  const chunkText = extractCandidateText(candidate);
                  if (chunkText) {
                    fullRaw += chunkText;
                    controller.enqueue(encoder.encode(sseLine({ type: "token", text: chunkText })));
                  }
                } catch {
                  return;
                }
              }

              try {
                while (true) {
                  const { done, value } = await reader.read();
                  if (done) break;
                  buffer += decoder.decode(value, { stream: true });
                  const lines = buffer.split(/\r?\n/);
                  buffer = lines.pop() ?? "";
                  for (const line of lines) processLine(line);
                }

                buffer += decoder.decode();
                if (buffer) {
                  for (const line of buffer.split(/\r?\n/)) processLine(line);
                  buffer = "";
                }

                const cleaned = stripMarker(fullRaw);
                const reply = cleaned.text || "I could not generate a response.";
                const flagged = cleaned.flagged || looksLikeInjection(data.text);

                const [confidence, followups] = await Promise.all([
                  rateConfidence(reply),
                  suggestFollowups(data.text, reply),
                ]);

                if (data.incognito) {
                  controller.enqueue(
                    encoder.encode(
                      sseLine({
                        type: "done",
                        conversationId: null,
                        title: "Incognito chat",
                        incognito: true,
                        reply,
                        confidence,
                        followups,
                        memory: null,
                        flagged,
                      }),
                    ),
                  );
                } else {
                  const message = await serverDb.Message.create({
                    conversation_id: conversation.id,
                    role: "assistant",
                    content: reply,
                    confidence: confidence?.level,
                    confidence_reason: confidence?.reason,
                  });
                  const memory =
                    settings?.memory_on === false ? null : await extractMemory(serverDb, data.text, reply);
                  controller.enqueue(
                    encoder.encode(
                      sseLine({
                        type: "done",
                        conversationId: conversation.id,
                        title: conversation.title,
                        incognito: false,
                        message,
                        reply,
                        confidence,
                        followups,
                        memory,
                        flagged,
                      }),
                    ),
                  );
                }
              } catch (err) {
                if (err?.name !== "AbortError") {
                  controller.enqueue(
                    encoder.encode(sseLine({ type: "error", error: err?.message || "Streaming failed" })),
                  );
                }
              } finally {
                controller.close();
              }
            },
            cancel() {
              reader.cancel().catch(() => null);
            },
          });

          return new Response(stream, {
            headers: {
              "Content-Type": "text/event-stream; charset=utf-8",
              "Cache-Control": "no-cache, no-transform",
              Connection: "keep-alive",
            },
          });
        } catch (err) {
          if (import.meta.env.DEV) console.error("[chat-stream]", err);
          return Response.json({ error: err?.message || "Failed to start stream" }, { status: err?.status || 500 });
        }
      },
    },
  },
});

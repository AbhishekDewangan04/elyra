import { env } from "cloudflare:workers";

const RETRY_DELAYS = [1000, 2000, 4000];
const RETRYABLE_STATUSES = new Set([429, 500, 503]);
const FALLBACK_MODEL = "gemini-flash-lite-latest";
const BUSY_MESSAGE = "Elyra is busy right now. Please try again in a moment.";

function getEnv(name, fallback = "") {
  return (typeof process !== "undefined" && process.env?.[name]) || env?.[name] || import.meta.env?.[name] || fallback;
}

function getGeminiKey() {
  return getEnv("GEMINI_API_KEY");
}

function getGeminiModel() {
  const raw = getEnv("GEMINI_MODEL", "gemini-3.5-flash-lite") || "gemini-3.5-flash-lite";
  return String(raw).trim().replace(/^models\//, "");
}

function sanitizeSchema(schema) {
  if (!schema || typeof schema !== "object") return schema;
  const out = {};
  for (const [k, v] of Object.entries(schema)) {
    if (k === "additionalProperties") continue;
    if (k === "properties" && v && typeof v === "object") {
      const props = {};
      for (const [pk, pv] of Object.entries(v)) props[pk] = sanitizeSchema(pv);
      out.properties = props;
    } else if (k === "items" && v && typeof v === "object") {
      out.items = sanitizeSchema(v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

function validateJsonSchema(value, schema, path = "$") {
  if (!schema || typeof schema !== "object") return null;
  if (schema.type === "object") {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return `${path} expected object`;
    }
    if (Array.isArray(schema.required)) {
      for (const key of schema.required) {
        if (value[key] === undefined || value[key] === null) {
          return `${path}.${key} is required`;
        }
      }
    }
    if (schema.properties && typeof schema.properties === "object") {
      for (const [key, sub] of Object.entries(schema.properties)) {
        if (value[key] !== undefined) {
          const err = validateJsonSchema(value[key], sub, `${path}.${key}`);
          if (err) return err;
        }
      }
    }
    return null;
  }
  if (schema.type === "array") {
    if (!Array.isArray(value)) return `${path} expected array`;
    if (schema.items) {
      for (let i = 0; i < value.length; i += 1) {
        const err = validateJsonSchema(value[i], schema.items, `${path}[${i}]`);
        if (err) return err;
      }
    }
    return null;
  }
  if (schema.type === "string" && typeof value !== "string") {
    return `${path} expected string`;
  }
  if (schema.type === "number" && (typeof value !== "number" || !Number.isFinite(value))) {
    return `${path} expected number`;
  }
  if (schema.type === "boolean" && typeof value !== "boolean") {
    return `${path} expected boolean`;
  }
  if (Array.isArray(schema.enum) && !schema.enum.includes(value)) {
    return `${path} unexpected enum value`;
  }
  return null;
}

function parseJsonResponse(text) {
  const trimmed = String(text ?? "").trim();
  const unwrapped = trimmed.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  return JSON.parse(unwrapped);
}

function buildParts({ prompt, file_urls, attachments }) {
  const parts = [];
  if (Array.isArray(attachments)) {
    for (const att of attachments) {
      if (att?.data && att?.mimeType) {
        parts.push({ inlineData: { mimeType: att.mimeType, data: att.data } });
      }
    }
  }
  const userText = file_urls?.length
    ? `${prompt}\n\nAttached files:\n${file_urls.join("\n")}`
    : prompt;
  parts.push({ text: userText });
  return parts;
}

function buildRequestBody(payload) {
  return {
    contents: [{ role: "user", parts: buildParts(payload) }],
    generationConfig: {
      maxOutputTokens: 8192,
      thinkingConfig: { thinkingBudget: 512 },
      ...(payload.response_json_schema
        ? {
            responseMimeType: "application/json",
            responseSchema: sanitizeSchema(payload.response_json_schema),
          }
        : {}),
    },
  };
}

function logPartsInDev(model, body) {
  if (!import.meta.env.DEV) return;
  const parts = body?.contents?.[0]?.parts ?? [];
  const inlineParts = parts.filter((p) => p.inlineData);
  const bytes = parts.reduce((sum, p) => sum + (p.inlineData?.data?.length ?? 0) + (p.text?.length ?? 0), 0);
  console.log(`[ai.server] ${model} parts=${parts.length} inlineData=${inlineParts.length} bytes=${bytes}`);
}

export function extractCandidateText(candidate) {
  const parts = candidate?.content?.parts;
  if (!Array.isArray(parts)) return "";
  return parts
    .filter((p) => !p?.thought)
    .map((p) => p?.text ?? "")
    .join("");
}

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    function onAbort() {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    }
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

async function withGeminiRetry(primaryModel, fn, signal) {
  let lastErr;
  for (let attempt = 0; attempt <= RETRY_DELAYS.length; attempt += 1) {
    try {
      return await fn(primaryModel);
    } catch (err) {
      if (err?.name === "AbortError") throw err;
      lastErr = err;
      if (import.meta.env.DEV) {
        console.error(`[ai.server] ${primaryModel} attempt ${attempt + 1} failed:`, err);
      }
      if (RETRYABLE_STATUSES.has(err?.status) && attempt < RETRY_DELAYS.length) {
        await sleep(RETRY_DELAYS[attempt], signal);
        continue;
      }
      break;
    }
  }

  const shouldFallback =
    primaryModel !== FALLBACK_MODEL &&
    (lastErr?.status === 404 || RETRYABLE_STATUSES.has(lastErr?.status));

  if (shouldFallback) {
    try {
      return await fn(FALLBACK_MODEL);
    } catch (fallbackErr) {
      if (fallbackErr?.name === "AbortError") throw fallbackErr;
      lastErr = fallbackErr;
      if (import.meta.env.DEV) {
        console.error(`[ai.server] fallback ${FALLBACK_MODEL} failed:`, fallbackErr);
      }
    }
  }

  if (RETRYABLE_STATUSES.has(lastErr?.status)) {
    const busyErr = new Error(BUSY_MESSAGE);
    busyErr.status = lastErr.status;
    throw busyErr;
  }

  throw lastErr;
}

async function callGeminiWithModel(model, payload) {
  const apiKey = getGeminiKey();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const cleanModel = String(model).trim().replace(/^models\//, "");
  const body = buildRequestBody(payload);
  logPartsInDev(cleanModel, body);

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${cleanModel}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(body),
    },
  );

  if (!response.ok) {
    const errText = await response.text().catch(() => response.statusText);
    const err = new Error(`Gemini request failed (${response.status}): ${errText}`);
    err.status = response.status;
    throw err;
  }

  const data = await response.json();
  const text = extractCandidateText(data?.candidates?.[0]);
  if (payload.response_json_schema) {
    let parsed;
    try {
      parsed = parseJsonResponse(text);
    } catch (parseErr) {
      const err = new Error(`Model JSON parse failed: ${parseErr?.message || "Invalid JSON"}`);
      err.schemaMismatch = true;
      throw err;
    }
    const mismatch = validateJsonSchema(parsed, payload.response_json_schema);
    if (mismatch) {
      const err = new Error(`Model JSON schema mismatch: ${mismatch}`);
      err.schemaMismatch = true;
      throw err;
    }
    return parsed;
  }
  return text;
}

export async function invokeGemini(payload) {
  const primaryModel = getGeminiModel();
  try {
    return await withGeminiRetry(primaryModel, (model) => callGeminiWithModel(model, payload));
  } catch (err) {
    if (err?.schemaMismatch) {
      if (import.meta.env.DEV) {
        console.warn("[ai.server] Schema mismatch, retrying once:", err.message);
      }
      return withGeminiRetry(primaryModel, (model) => callGeminiWithModel(model, payload));
    }
    throw err;
  }
}

async function openGeminiStream(model, payload, signal) {
  const apiKey = getGeminiKey();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const cleanModel = String(model).trim().replace(/^models\//, "");
  const body = buildRequestBody(payload);
  logPartsInDev(cleanModel, body);

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${cleanModel}:streamGenerateContent?alt=sse`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(body),
      signal,
    },
  );

  if (!response.ok) {
    const errText = await response.text().catch(() => response.statusText);
    const err = new Error(`Gemini stream failed (${response.status}): ${errText}`);
    err.status = response.status;
    throw err;
  }

  return response;
}

export async function streamGemini(payload, signal) {
  const primaryModel = getGeminiModel();
  return withGeminiRetry(primaryModel, (model) => openGeminiStream(model, payload, signal), signal);
}

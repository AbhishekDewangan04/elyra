import { getRequest, getResponseStatus } from "@tanstack/react-start/server";
import { env, waitUntil } from "cloudflare:workers";

const FEED_CONTEXT_HEADER = "x-b44-feed-context";
const SECRET_MIN_CHARS = 8;
const NAME_MAX_CHARS = 64;
const MESSAGE_MAX_BYTES = 500;
const STACK_MAX_BYTES = 4 * 1024;
const LOGGED_ERRORS_KEPT = 8;
const BODY_MAX_BYTES = 2 * 1024;
const BODY_WAIT_MS = 50;

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const recorded = new WeakMap();
const loggedErrors = new WeakMap();

function cutBytes(text, maxBytes) {
  const bytes = encoder.encode(text);
  if (bytes.length <= maxBytes) return text;
  let end = maxBytes;
  while (end > 0 && (bytes[end] & 0xc0) === 0x80) end--;
  return decoder.decode(bytes.subarray(0, end));
}

function cutStack(stack) {
  const cut = cutBytes(stack, STACK_MAX_BYTES);
  const lineEnd = cut === stack ? -1 : cut.lastIndexOf("\n");
  return lineEnd > 0 ? cut.slice(0, lineEnd) : cut;
}

function scrubber() {
  const secrets = Object.values(env)
    .filter((value) => typeof value === "string" && value.length >= SECRET_MIN_CHARS)
    .sort((a, b) => b.length - a.length);
  return (text) => secrets.reduce((scrubbed, secret) => scrubbed.replaceAll(secret, "[redacted]"), text.toWellFormed());
}

function write(request, error, { status, fn, route }) {
  if (status < 500 || !request.headers.has(FEED_CONTEXT_HEADER) || request.signal.aborted) return;
  const seen = recorded.get(request);
  if (seen?.has(error)) return;
  const raw = typeof error === "string" ? error : error?.message;
  if (typeof raw !== "string" || !raw.trim()) return;
  const scrub = scrubber();
  const record = {
    v: 1,
    kind: "response",
    status,
    name: typeof error?.name === "string" ? Array.from(scrub(error.name)).slice(0, NAME_MAX_CHARS).join("") : undefined,
    message: cutBytes(scrub(raw), MESSAGE_MAX_BYTES),
    stack: typeof error?.stack === "string" ? cutStack(scrub(error.stack)) : undefined,
    fn,
    route,
  };
  const line = { _b44_env: "prod", level: "error", message: JSON.stringify({ _b44_error: record }) };
  recorded.set(request, (seen ?? new Set()).add(error));
  console.log(line);
}

function safely(report) {
  try {
    report();
  } catch {
    return;
  }
}

function stampedRequest() {
  try {
    const request = getRequest();
    return request.headers.has(FEED_CONTEXT_HEADER) ? request : undefined;
  } catch {
    return undefined;
  }
}

function remember(args) {
  const request = stampedRequest();
  if (!request) return;
  const errors = args.filter((arg) => arg instanceof Error);
  if (errors.length === 0) return;
  loggedErrors.set(request, [...(loggedErrors.get(request) ?? []), ...errors].slice(-LOGGED_ERRORS_KEPT));
}

for (const method of ["debug", "dir", "error", "info", "log", "trace", "warn"]) {
  const original = console[method];
  console[method] = (...args) => {
    safely(() => remember(args));
    return original.apply(console, args);
  };
}

async function readJson(response) {
  const reader = response.body?.getReader();
  if (!reader) return undefined;
  let timer;
  const late = new Promise((resolve) => (timer = setTimeout(resolve, BODY_WAIT_MS)));
  try {
    const chunks = [];
    let size = 0;
    for (;;) {
      const read = await Promise.race([reader.read(), late]);
      if (!read) return undefined;
      if (read.done) return JSON.parse(await new Blob(chunks).text());
      size += read.value.byteLength;
      if (size > BODY_MAX_BYTES) return undefined;
      chunks.push(read.value);
    }
  } catch {
    return undefined;
  } finally {
    clearTimeout(timer);
    reader.cancel().catch(() => {});
  }
}

const strings = (value) =>
  typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(strings) : [];

function bodyMessage(body) {
  if (!body || typeof body !== "object") return undefined;
  const generic = body.error === "Internal server error" && "details" in body;
  const fields = [generic ? undefined : body.error, body.message, body.detail, body.details, body.error?.message];
  return fields.find((value) => typeof value === "string" && value.trim());
}

function describe(body, errors) {
  const texts = strings(body);
  const repeated = errors.findLast(
    ({ message }) => typeof message === "string" && message.trim() && texts.some((text) => text.includes(message)),
  );
  return repeated ?? bodyMessage(body) ?? errors.at(-1);
}

export const recordFunctionError = (error, serverFnMeta) =>
  safely(() => {
    const status = getResponseStatus();
    write(getRequest(), error, { status: status >= 400 ? status : 500, fn: serverFnMeta?.name ?? serverFnMeta?.id });
  });

export const recordRequestError = (request, error) =>
  safely(() => {
    const status = error?.status ?? error?.statusCode;
    write(request, error, { status: Number.isInteger(status) && status >= 400 && status <= 599 ? status : 500 });
  });

export const recordRouteError = (request, error, route) => safely(() => write(request, error, { status: 500, route }));

export const recordErrorResponse = (request, result) =>
  safely(() => {
    const status = result?.response?.status;
    if (!(status >= 500) || !request.headers.has(FEED_CONTEXT_HEADER) || recorded.has(request)) return;
    const copy = result.response.clone();
    waitUntil(
      readJson(copy)
        .then((body) => {
          if (!recorded.has(request)) write(request, describe(body, loggedErrors.get(request) ?? []), { status });
        })
        .catch(() => {}),
    );
  });

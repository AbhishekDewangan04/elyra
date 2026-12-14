import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatError(err, fallback) {
  if (import.meta.env.DEV) {
    console.error(err);
    const msg = err?.message || (typeof err === "string" ? err : "");
    if (msg) return msg;
  }
  return fallback;
}

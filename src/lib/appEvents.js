export const CONVERSATIONS_CHANGED = "elyra:conversations";
export const LENSES_CHANGED = "elyra:lenses";

export function refreshConversations() {
  window.dispatchEvent(new Event(CONVERSATIONS_CHANGED));
}

export function refreshLenses() {
  window.dispatchEvent(new Event(LENSES_CHANGED));
}
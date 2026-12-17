/**
 * Tiny typed bridge between Community (remix / publish) and the studio.
 * Keeps the two sections decoupled without lifting state into a provider.
 */

import type { CreationConfig } from "@/lib/config/creation";

const REMIX_EVENT = "evermore:remix";
const SUBMITTED_EVENT = "evermore:submitted";

export function loadIntoStudio(config: CreationConfig) {
  window.dispatchEvent(new CustomEvent<CreationConfig>(REMIX_EVENT, { detail: config }));
  document.getElementById("create")?.scrollIntoView({ behavior: "smooth" });
}

export function onRemix(handler: (config: CreationConfig) => void): () => void {
  const listener = (e: Event) => handler((e as CustomEvent<CreationConfig>).detail);
  window.addEventListener(REMIX_EVENT, listener);
  return () => window.removeEventListener(REMIX_EVENT, listener);
}

export function notifySubmitted() {
  window.dispatchEvent(new Event(SUBMITTED_EVENT));
}

export function onSubmitted(handler: () => void): () => void {
  window.addEventListener(SUBMITTED_EVENT, handler);
  return () => window.removeEventListener(SUBMITTED_EVENT, handler);
}
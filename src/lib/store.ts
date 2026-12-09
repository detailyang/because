import { seedDecisions } from "./seed";
import type { Decision } from "./types";

const STORAGE_KEY = "because.workspace.v1";
const LISTENERS = new Set<() => void>();

function isBrowser() {
  return typeof window !== "undefined";
}

export function loadDecisions(): Decision[] {
  if (!isBrowser()) return seedDecisions;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = seedDecisions.map((decision) => ({ ...decision }));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as Decision[];
    if (!Array.isArray(parsed)) throw new Error("bad store");
    return parsed;
  } catch {
    return seedDecisions;
  }
}

export function saveDecisions(decisions: Decision[]) {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(decisions));
  } catch (error) {
    console.warn("[because] could not persist workspace", error);
  }
  LISTENERS.forEach((listener) => listener());
}

export function subscribe(listener: () => void) {
  LISTENERS.add(listener);
  return () => LISTENERS.delete(listener);
}

export function newDecisionId() {
  return `dec_${Math.random().toString(36).slice(2, 10)}`;
}

export function resetWorkspace() {
  if (!isBrowser()) return seedDecisions;
  window.localStorage.removeItem(STORAGE_KEY);
  return loadDecisions();
}

export function dueForReview(decision: Decision, now = new Date()) {
  if (!decision.reviewOn) return false;
  return new Date(`${decision.reviewOn}T00:00:00`).getTime() <= now.getTime();
}

export function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value.length > 10 ? value : `${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

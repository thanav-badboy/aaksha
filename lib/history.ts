"use client";
import type { Analysis, Comparison, GoalId, SessionRecord } from "./types";

const KEY = "aaksha.sessions.v1";
const LIMIT = 30;

export function loadSessions(): SessionRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function save(list: SessionRecord[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, LIMIT)));
  } catch {
    /* storage full or disabled — history is optional */
  }
}

/** Stores text metadata only. The photograph is never saved. */
export function recordSession(goal: GoalId, a: Analysis, demo = false): string {
  const id = crypto.randomUUID();
  const rec: SessionRecord = {
    id,
    createdAt: new Date().toISOString(),
    goal,
    headline: a.overall.headline,
    summary: a.overall.summary,
    ratings: { composition: a.composition.rating, lighting: a.lighting.rating, goalFit: a.goalFit.rating },
    priorities: a.priorities.map((p) => p.title),
    demo,
  };
  save([rec, ...loadSessions()]);
  return id;
}

export function attachComparison(id: string, c: Comparison) {
  save(loadSessions().map((s) => (s.id === id ? { ...s, comparison: { verdict: c.verdict, headline: c.headline } } : s)));
}

export function deleteSession(id: string) {
  save(loadSessions().filter((s) => s.id !== id));
}

export function clearSessions() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}

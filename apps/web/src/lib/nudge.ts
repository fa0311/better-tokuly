import {
  NO_NUDGE,
  type NudgeRecord,
  NudgeRecordSchema,
  nudgeLater,
  nudgeMomentFits,
  nudgeMomentUsed,
  nudgeResting,
} from "@tokuly/core/nudge";
import { readStorage } from "@tokuly/core/stored";
import { useEffect } from "react";
import { create } from "zustand";

/**
 * The offers the web makes of itself (turn on push, get the app, add to the home screen): when each
 * was waved away (`@tokuly/core/nudge` decides when it may come back), and which one floats over
 * the page right now, so two never stack.
 */
export type NudgeKind = "push" | "install" | "location-app";

const KEYS: Record<NudgeKind, string> = {
  push: "tokuly.nudge.push",
  install: "tokuly.nudge.install",
  // The app where location is the point (`features/map/location-app-card.tsx`): not a floating offer.
  "location-app": "tokuly.nudge.location-app",
};

function read(kind: NudgeKind): NudgeRecord {
  return readStorage(() => window.localStorage, KEYS[kind], NudgeRecordSchema) ?? NO_NUDGE;
}

function write(kind: NudgeKind, record: NudgeRecord): void {
  try {
    window.localStorage.setItem(KEYS[kind], JSON.stringify(record));
  } catch {
    // Private browsing without storage: the offer comes back next visit, which is all that is lost.
  }
}

interface NudgeState {
  records: Partial<Record<NudgeKind, NudgeRecord>>;
  /** The floating offer of this visit, if any. */
  floating: NudgeKind | null;
}

const useNudges = create<NudgeState>(() => ({ records: {}, floating: null }));

function record(kind: NudgeKind): NudgeRecord {
  const known = useNudges.getState().records[kind];
  // Read from storage until the first change; nothing is set here, since renders call it.
  return known ?? (typeof window === "undefined" ? NO_NUDGE : read(kind));
}

function save(kind: NudgeKind, next: NudgeRecord): void {
  write(kind, next);
  useNudges.setState((state) => ({ records: { ...state.records, [kind]: next } }));
}

/** Whether `kind` is resting after a "later", kept current. */
export function useNudgeResting(kind: NudgeKind): boolean {
  const known = useNudges((state) => state.records[kind]);
  return nudgeResting(known ?? record(kind), Date.now());
}

/** "Later": the offer rests for its next cool-down. */
export function nudgeDismissed(kind: NudgeKind): void {
  save(kind, nudgeLater(record(kind), Date.now()));
}

/** Whether `moment` may bring `kind` back early now; marks it used when it does. */
export function takeNudgeMoment(kind: NudgeKind, moment: string): boolean {
  const current = record(kind);
  if (!nudgeMomentFits(current, moment, Date.now())) return false;
  save(kind, nudgeMomentUsed(current, moment));
  return true;
}

/**
 * The offer that floated over the page during this visit, if any: one per visit, so another one
 * waits for the next visit instead of sliding in when the first is answered.
 */
export function useFloatingNudge(): NudgeKind | null {
  return useNudges((state) => state.floating);
}

/** Says that `kind` floats over the page (`shown`); it keeps the place for the rest of the visit. */
export function useFloating(kind: NudgeKind, shown: boolean): void {
  useEffect(() => {
    if (shown && !useNudges.getState().floating) useNudges.setState({ floating: kind });
  }, [kind, shown]);
}

/**
 * Pages where a floating offer may appear: the calm top-level ones. Never the map (its own cards
 * live where the offer would go), a composer, a player or a page in the middle of a task.
 */
const CALM_PAGES = new Set([
  "/me",
  "/friends",
  "/chat",
  "/notifications",
  "/settings",
  "/stamps",
  "/wallet",
  "/announcements",
]);

export function calmPage(pathname: string): boolean {
  return CALM_PAGES.has(pathname.replace(/\/+$/, ""));
}

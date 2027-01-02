import { DRAFTS_MAX, staysInMemory } from "@tokuly/core/drafts";
import { type DraftedKind, isAbout } from "@tokuly/core/drafts/gone";
import type { HereKind } from "@tokuly/core/here";
import type { Audience } from "@tokuly/core/notes";
import { fromKeptText, toKeptText } from "@tokuly/core/query";
import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import { create } from "zustand";
import { currentAccount } from "./account";
import { readKeptDrafts, writeKeptDrafts } from "./kept";

/**
 * What was typed and not sent, per thing written to or answered (`draftKey` of `@tokuly/core/drafts`), of
 * the account signed in, as the web's `lib/drafts`. Drafts are the device's concern: they are in memory
 * while the account is on screen and in the account's own kept file (`./kept`), which no other
 * account reads and which goes when it signs out. Leaving the screen, switching accounts
 * and closing the app keep them; the server never hears of them. `useDraft` is what a field uses.
 */

/** The file is written this long after the last key. */
const WRITE_AFTER_MS = 400;

/** What was set for a note besides its words, kept with them. */
export interface NoteChoices {
  audience?: Audience;
  contentWarning?: boolean;
  contentWarningText?: string;
  adultsOnly?: boolean;
  /** What the words become, of the form for "I'm here". */
  kinds?: HereKind[];
}

interface Drafts {
  /** What the device kept is in `texts` (a field that opened earlier takes its draft now). */
  ready: boolean;
  /** Key → text, the one typed last at the end. */
  texts: Record<string, string>;
  /** Note drafts (`note:…`): what was set besides the words. */
  choices: Record<string, NoteChoices>;
}

export const useDrafts = create<Drafts>(() => ({ ready: false, texts: {}, choices: {} }));

/** The session whose drafts are written to the device, while its screens are up. */
let keptFor: string | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

function write(): void {
  if (timer) clearTimeout(timer);
  timer = undefined;
  if (!keptFor) return;
  const { texts: all, choices } = useDrafts.getState();
  const texts = Object.fromEntries(Object.entries(all).filter(([key]) => !staysInMemory(key)));
  writeKeptDrafts(
    keptFor,
    Object.keys(texts).length > 0 ? toKeptText({ version: 1, texts, choices }) : null,
  );
}

/**
 * The words kept under `key`; empty when there are none. For what happens later: while a component
 * draws, the React Compiler would read it only once (`lint/no-draft-in-render.grit`), so it follows
 * them with `useDraft`.
 */
export function loadDraft(key: string): string {
  return useDrafts.getState().texts[key] ?? "";
}

/**
 * Keeps `text` under `key` (a note's with what was set for it); nothing but spaces takes the draft
 * away.
 */
export function saveDraft(key: string, text: string, noteChoices?: NoteChoices): void {
  const state = useDrafts.getState();
  const { [key]: before, ...others } = state.texts;
  if ((before ?? "") === text && !noteChoices) return;
  const texts = text.trim() ? { ...others, [key]: text } : others;
  for (const oldest of Object.keys(texts).slice(0, -DRAFTS_MAX)) delete texts[oldest];
  const choices = Object.fromEntries(
    Object.entries(noteChoices ? { ...state.choices, [key]: noteChoices } : state.choices).filter(
      ([kept]) => kept in texts,
    ),
  );
  useDrafts.setState({ texts, choices });
  timer ??= setTimeout(write, WRITE_AFTER_MS);
}

/** Takes the draft under `key` away if it still says `text`, whoever shows it by now: words typed since stay. */
export function dropDraft(key: string, text: string): void {
  if (useDrafts.getState().texts[key]?.trim() === text.trim()) saveDraft(key, "");
}

/**
 * Called where the app learns that something is gone for good, not only out of public view: takes away
 * what was being written to it, as nobody could open it to find the words.
 */
export function dropDraftsOf(kind: DraftedKind, id: string): void {
  for (const key of Object.keys(useDrafts.getState().texts))
    if (isAbout(key, kind, id)) saveDraft(key, "");
}

/** Resolves once what the device kept is in memory, at once when it is. */
export const draftsReady = (): Promise<void> =>
  new Promise((resolve) => {
    if (useDrafts.getState().ready) return resolve();
    const stop = useDrafts.subscribe(({ ready }) => {
      if (!ready) return;
      stop();
      resolve();
    });
  });

/**
 * The draft of a field that writes to, or answers, what `key` names; without one nothing is kept. What
 * the device kept arrives a moment after a cold start: `restore` is given it then, for a field that is
 * still as it began.
 */
export function useDraft(key: string | undefined, restore?: (text: string) => void) {
  const ready = useDrafts((state) => state.ready);
  const late = useRef(!ready);
  useEffect(() => {
    if (!ready || !late.current) return;
    late.current = false;
    const text = key === undefined ? "" : loadDraft(key);
    if (text) restore?.(text);
  }, [ready]);
  return {
    kept: key !== undefined,
    /** The words kept as they are now, empty when there are none; a field starts from them. */
    text: useDrafts(({ texts }) => (key === undefined ? "" : (texts[key] ?? ""))),
    drop: (text: string) => key !== undefined && dropDraft(key, text),
    save: (text: string) => key !== undefined && saveDraft(key, text),
  };
}

/** What is kept of a note as it is now: its words, and what was set for them. */
export function useNoteDraft(key: string | undefined): { text: string; choices: NoteChoices } {
  const text = useDrafts(({ texts }) => (key === undefined ? "" : (texts[key] ?? "")));
  const choices = useDrafts((state) => (key === undefined ? undefined : state.choices[key]));
  return { text, choices: choices ?? {} };
}

/**
 * While someone is signed in: what the device kept of their drafts is put back, and every
 * change is written a little later, and at once when the app leaves the screen.
 */
export function useDraftsKept(): void {
  useEffect(() => {
    const account = currentAccount();
    if (!account) return;
    const { sessionId } = account;
    keptFor = sessionId;
    void readKeptDrafts(sessionId).then((text) => {
      if (keptFor !== sessionId) return;
      const kept = text
        ? (fromKeptText(text) as {
            version?: number;
            texts?: unknown;
            choices?: Record<string, NoteChoices>;
          })
        : null;
      const texts: Record<string, string> = {};
      if (kept?.version === 1 && kept.texts && typeof kept.texts === "object")
        for (const [conversationId, draft] of Object.entries(kept.texts))
          if (typeof draft === "string" && draft.trim()) texts[conversationId] = draft;
      // What was typed while the file was read is newer than the file.
      useDrafts.setState((state) => ({
        ready: true,
        texts: { ...texts, ...state.texts },
        choices: { ...kept?.choices, ...state.choices },
      }));
    });
    const appState = AppState.addEventListener("change", (state) => {
      if (state !== "active" && timer) write();
    });
    return () => {
      appState.remove();
      if (keptFor !== sessionId) return;
      if (timer) write();
      keptFor = null;
    };
  }, []);
}

/** Forgets the drafts in memory: the account left, and the next one never sees them. Its file waits for it. */
export function clearDrafts(): void {
  if (timer) write();
  keptFor = null;
  useDrafts.setState({ ready: false, texts: {}, choices: {} });
}

import { fromKeptText, toKeptText } from "@tokuly/core/query";
import { useEffect } from "react";
import { AppState } from "react-native";
import { create } from "zustand";
import { currentAccount } from "#/features/session/account";
import { readKeptDrafts, writeKeptDrafts } from "#/features/session/kept";

/**
 * What was typed in a conversation and not sent, per conversation, of the account signed in
 * (the web's `drafts.ts`). Drafts are the device's concern: they are in memory while the account
 * is on screen and in the account's own kept file (`#/features/session/kept`), which no other
 * account reads and which goes when it signs out. Leaving a conversation, switching accounts
 * and closing the app keep them; the server never hears of them. The note composer keeps the
 * words of a note not posted here too, under keys of its own (`note:…`, `#/features/notes/compose-screen`).
 */

/** The device keeps this many drafts: the ones typed longest ago go first. */
const MAX_DRAFTS = 100;
/** The file is written this long after the last key. */
const WRITE_AFTER_MS = 400;

interface Drafts {
  /** What the device kept is in `texts` (a field that opened earlier takes its draft now). */
  ready: boolean;
  /** Conversation → text, the one typed last at the end. */
  texts: Record<string, string>;
}

export const useDrafts = create<Drafts>(() => ({ ready: false, texts: {} }));

/** The session whose drafts are written to the device, while its screens are up. */
let keptFor: string | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

function write(): void {
  if (timer) clearTimeout(timer);
  timer = undefined;
  if (!keptFor) return;
  const { texts } = useDrafts.getState();
  writeKeptDrafts(
    keptFor,
    Object.keys(texts).length > 0 ? toKeptText({ version: 1, texts }) : null,
  );
}

/** The draft of a conversation; empty when there is none. */
export function loadDraft(conversationId: string): string {
  return useDrafts.getState().texts[conversationId] ?? "";
}

/** Keeps `text` as the conversation's draft; nothing but spaces takes the draft away. */
export function saveDraft(conversationId: string, text: string): void {
  const { [conversationId]: before, ...others } = useDrafts.getState().texts;
  if ((before ?? "") === text) return;
  const texts = text.trim() ? { ...others, [conversationId]: text } : others;
  for (const oldest of Object.keys(texts).slice(0, -MAX_DRAFTS)) delete texts[oldest];
  useDrafts.setState({ texts });
  timer ??= setTimeout(write, WRITE_AFTER_MS);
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
      const kept = text ? (fromKeptText(text) as { version?: number; texts?: unknown }) : null;
      const texts: Record<string, string> = {};
      if (kept?.version === 1 && kept.texts && typeof kept.texts === "object")
        for (const [conversationId, draft] of Object.entries(kept.texts))
          if (typeof draft === "string" && draft.trim()) texts[conversationId] = draft;
      // What was typed while the file was read is newer than the file.
      useDrafts.setState((state) => ({ ready: true, texts: { ...texts, ...state.texts } }));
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
  useDrafts.setState({ ready: false, texts: {} });
}

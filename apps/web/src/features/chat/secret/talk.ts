/**
 * Secret talks in this browser, as the rest of the chat sees them: what each one's messages say here
 * and how far its keys are. The cryptography (`runtime.ts`) loads only when a secret talk is opened
 * or changes, never with the first page.
 */
import type { chat } from "@tokuly/api";
import { isSecret } from "@tokuly/core/chat";
import { peopleOf, SecretClient } from "@tokuly/secret-talk/client";
import { deleteStores, heldStore, IdbStore } from "@tokuly/secret-talk/idb";
import { namesIn } from "@tokuly/secret-talk/name";
import {
  noSecrets,
  type Plain,
  type TalkDevices,
  type TalkStatus,
} from "@tokuly/secret-talk/state";
import { arriving, HELD_BACK_MS } from "@tokuly/secret-talk/view";
import { useEffect, useRef, useState } from "react";
import { loadNow } from "#/lib/load-module";
import { useSessionStore } from "#/stores/session";
import { useSecret } from "./held";

export { payloadOf, peopleOf, uploadSealed, uploadsOf } from "@tokuly/secret-talk/client";

export { useSecret };

const NONE: Record<string, Plain> = {};

export const useSecretPlain = (conversationId: string) =>
  useSecret((state) => state.plain[conversationId] ?? NONE);

export const useTalkStatus = (conversationId: string): TalkStatus | undefined =>
  useSecret((state) => state.status[conversationId]);

/** The devices that read a talk; `undefined` until this browser is one of them. */
export const useTalkDevices = (conversationId: string): TalkDevices | undefined =>
  useSecret((state) => state.devices[conversationId]);

/**
 * Up to which message of an open talk was waited for long enough while it was read (`arriving`): what
 * came until then shows, read or not.
 */
export function useWaitedFor(
  messages: readonly chat.Message[],
  talk: Parameters<typeof arriving>[1],
): bigint {
  const [waitedFor, setWaitedFor] = useState(-1n);
  const waiting = arriving(messages, talk).filter((message) => message.seq > waitedFor);
  const oldest = waiting[0]?.id;
  const newest = useRef(waitedFor);
  useEffect(() => {
    newest.current = waiting.at(-1)?.seq ?? waitedFor;
  });
  useEffect(() => {
    if (!oldest) return;
    const timer = setTimeout(() => setWaitedFor(newest.current), HELD_BACK_MS);
    return () => clearTimeout(timer);
  }, [oldest]);
  return waitedFor;
}

/** The account's session here. It fails once that is over: its store would be made again. */
function sessionOf(userId: string): string {
  const { state } = useSessionStore.getState();
  if (state.status !== "signedIn" || state.me.user?.id !== userId)
    throw new Error("the account's secret talks are closed");
  return state.sessionId;
}

/** Before the account's store opens: one that an earlier session left goes. Resolves to the session. */
async function ownStore(userId: string): Promise<string> {
  const session = sessionOf(userId);
  const held = await heldStore(userId);
  if (held?.session && held.session !== session) await deleteStores(userId);
  return sessionOf(userId);
}

export const secretTalks = new SecretClient({
  open: async (userId) => {
    const { openTalks } = await loadNow(() => import("./runtime"));
    return openTalks(userId, await ownStore(userId));
  },
  names: async (userId) => {
    await ownStore(userId);
    const store = new IdbStore(userId);
    try {
      return await namesIn(store);
    } finally {
      await store.close();
    }
  },
  change: (update) => useSecret.setState(update),
});

/**
 * This browser took somebody in or out: if the talk is a secret one, it changes who reads it now, before
 * the other devices take their turn.
 */
export function afterMembersChanged(conversation: chat.Conversation, myId: string): void {
  if (isSecret(conversation)) secretTalks.sync(conversation.id, peopleOf(conversation), myId);
}

/** The signed-in account's id, outside React. */
export function currentUserId(): string | undefined {
  const state = useSessionStore.getState().state;
  return state.status === "signedIn" ? state.me.user?.id : undefined;
}

/**
 * Signing out: the account's secret-talk keys and what they read leave this browser (every account's
 * without `userId`). What is cut off goes with the next load (`#/lib/secret-stores`).
 */
export async function forgetSecretTalks(userId?: string): Promise<void> {
  await secretTalks.close();
  useSecret.setState(noSecrets());
  await deleteStores(userId);
}

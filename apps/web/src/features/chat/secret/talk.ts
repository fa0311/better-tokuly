/**
 * Secret talks in this browser, as the rest of the chat sees them: what each one's messages say here
 * and how far its keys are. The cryptography (`runtime.ts`) loads only when a secret talk is opened
 * or changes, never with the first page.
 */
import { SecretClient } from "@tokuly/secret-talk/client";
import { deleteSecretDatabases } from "@tokuly/secret-talk/idb";
import {
  noSecrets,
  type Plain,
  type SecretState,
  type TalkDevices,
  type TalkStatus,
} from "@tokuly/secret-talk/state";
import { create } from "zustand";
import { loadNow } from "#/lib/load-module";
import { useSessionStore } from "#/stores/session";

export { payloadOf } from "@tokuly/secret-talk/client";

export const useSecret = create<SecretState>(noSecrets);

const NONE: Record<string, Plain> = {};

export const useSecretPlain = (conversationId: string) =>
  useSecret((state) => state.plain[conversationId] ?? NONE);

export const useTalkStatus = (conversationId: string): TalkStatus | undefined =>
  useSecret((state) => state.status[conversationId]);

/** The devices that read a talk; `undefined` until this browser is one of them. */
export const useTalkDevices = (conversationId: string): TalkDevices | undefined =>
  useSecret((state) => state.devices[conversationId]);

export const secretTalks = new SecretClient({
  open: async (userId) => (await loadNow(() => import("./runtime"))).openTalks(userId),
  change: (update) => useSecret.setState(update),
});

/** The signed-in account's id, outside React. */
export function currentUserId(): string | undefined {
  const state = useSessionStore.getState().state;
  return state.status === "signedIn" ? state.me.user?.id : undefined;
}

/** Signing out: every account's secret-talk keys and what they read leave this browser. */
export async function forgetSecretTalks(): Promise<void> {
  await secretTalks.close();
  useSecret.setState(noSecrets());
  await deleteSecretDatabases();
}

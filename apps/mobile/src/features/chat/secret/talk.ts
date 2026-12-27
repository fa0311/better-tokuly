/**
 * Secret talks on this phone, as the rest of the chat sees them: what each one's messages say here
 * and how far its keys are. The cryptography (`runtime.ts`) loads only when a secret talk is opened
 * or changes, never with the app.
 */
import { SecretClient } from "@tokuly/secret-talk/client";
import {
  noSecrets,
  type Plain,
  type SecretState,
  type TalkDevices,
  type TalkStatus,
} from "@tokuly/secret-talk/state";
import { create } from "zustand";
import { AccountChanged, currentAccount, ensureActive } from "#/features/session/account";
import { forgetFetched } from "#/platform/fetched";
import { sweepShownFiles } from "./shown-files";
import { removeSecretTalks } from "./storage";

export const useSecret = create<SecretState>(noSecrets);

/** What a talk's messages say; `undefined` until what the phone keeps was read. */
export const useSecretPlain = (conversationId: string): Record<string, Plain> | undefined =>
  useSecret((state) => state.plain[conversationId]);

export const useTalkStatus = (conversationId: string): TalkStatus | undefined =>
  useSecret((state) => state.status[conversationId]);

/** The devices that read a talk; `undefined` until this phone is one of them. */
export const useTalkDevices = (conversationId: string): TalkDevices | undefined =>
  useSecret((state) => state.devices[conversationId]);

export const secretTalks = new SecretClient({
  open: async (userId) => {
    const account = currentAccount();
    if (account?.userId !== userId) throw new AccountChanged();
    const { openTalks } = await import("./runtime");
    ensureActive(account);
    return openTalks(account);
  },
  change: (update) => useSecret.setState(update),
});

let closing: Promise<void> = Promise.resolve();

/**
 * The account leaves the screen, to come back or for good: nothing is decrypted for it from here on,
 * and what it read leaves the memory. What the phone keeps of its talks stays (`forgetSecretTalks`).
 */
export function closeSecretTalks(): Promise<void> {
  const closed = secretTalks.close();
  useSecret.setState(noSecrets());
  closing = closing.then(() => closed);
  return closing;
}

/**
 * The one place that decides when the keys and what they read go: once the phone no longer holds
 * the session (`held`: the one in use and those set aside). It signed out, the server ended it, or
 * the account was taken off the phone. An account set aside keeps its talks for its return, as in a
 * browser: without a backup of the keys every switch would lose them, and the other person would see a
 * device leave and join each time.
 */
export async function forgetSecretTalks(held: ReadonlySet<string>): Promise<void> {
  if (!currentAccount()) void closeSecretTalks();
  await closing;
  sweepShownFiles();
  // One that was handed to another app, too: its copy waits there for the next.
  forgetFetched();
  // Whoever signed in since `held` was asked for is held too.
  await removeSecretTalks((id) => held.has(id) || currentAccount()?.sessionId === id);
}

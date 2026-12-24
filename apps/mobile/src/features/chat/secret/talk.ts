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

/**
 * The account leaves this phone's screen, or its session ended: its keys and what they read go.
 * This is the one place that says so for an account that is only set aside, too: to keep its talks
 * for its return, `storage.ts` would hold one store per session, swept like the other kept files.
 */
export async function forgetSecretTalks(): Promise<void> {
  const closed = secretTalks.close();
  useSecret.setState(noSecrets());
  await closed;
  await removeSecretTalks();
}

import { type QueryClient, useQuery } from "@tanstack/react-query";
import { create, emoji } from "@tokuly/api";
import { emojiKeys, emojiQueries } from "@tokuly/core/emoji";
import { type Account, currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { emojiClient } from "./catalog";

/** Strings of this area (`@tokuly/i18n`). */
export const NS = "emoji";

/** `RecordUse` takes at most this many emoji per call. */
const USE_BATCH = 50;
const USE_FLUSH_MS = 1500;

/** Uses waiting to be told, per account that made them. */
const waitingUses = new Map<Account, Set<string>>();
let useTimer: ReturnType<typeof setTimeout> | undefined;
let useCache: QueryClient | undefined;

/** Called by the feature's background component, so that a report can refresh "recently used". */
export function bindUseReporting(queryClient: QueryClient | undefined): void {
  useCache = queryClient;
}

/** Sends the uses waiting; with `only`, just that account's (it is leaving). */
export async function flushUses(only?: Account): Promise<void> {
  if (!only && useTimer) clearTimeout(useTimer);
  if (!only) useTimer = undefined;
  const batches = [...waitingUses].filter(([account]) => !only || account === only);
  for (const [account] of batches) waitingUses.delete(account);
  for (const [account, emojis] of batches) {
    try {
      for (let at = 0; at < emojis.size; at += USE_BATCH)
        await account.api
          .service(emoji.EmojiService)
          .recordUse({ emojis: [...emojis].slice(at, at + USE_BATCH) });
      if (isActive(account)) void useCache?.invalidateQueries({ queryKey: emojiKeys.recent });
    } catch {
      // "Recently used" is a convenience: a report that did not arrive is not worth an error.
    }
  }
}

/**
 * Tells the server which emoji the person just used, so they appear under
 * "recently used" and count towards "popular", as the web's
 * `recordEmojiUse`: written as in text (`:name:` or the character),
 * collected for a moment and sent together, as the account that used them.
 */
export function recordEmojiUse(emojis: Iterable<string>): void {
  const account = currentAccount();
  if (!account) return;
  const waiting = waitingUses.get(account) ?? new Set<string>();
  for (const item of emojis) if (item) waiting.add(item);
  if (waiting.size === 0) return;
  waitingUses.set(account, waiting);
  useTimer ??= setTimeout(() => void flushUses(), USE_FLUSH_MS);
}

/** Forgets uses not told yet: their account left the device. */
export function forgetEmojiUses(): void {
  waitingUses.clear();
  if (useTimer) clearTimeout(useTimer);
  useTimer = undefined;
}

export const submissionClient = () => api().service(emoji.EmojiSubmissionService);

/** The person as a submitter: whether their emoji skip review, how many wait, and the limits. */
export function useSubmitterProfile() {
  return useQuery({
    queryKey: emojiKeys.submitter,
    queryFn: async () => (await submissionClient().getSubmitterProfile({})).profile ?? null,
  });
}

export function useDeck() {
  return useQuery(emojiQueries.deck(emojiClient));
}

export function useRecentEmoji(enabled = true) {
  return useQuery({ ...emojiQueries.recent(emojiClient), enabled });
}

export function useEmojiDetail(name: string) {
  return useQuery({ ...emojiQueries.detail(emojiClient, name), enabled: name !== "" });
}

/**
 * Saves the deck as `emojis` (`:name:` or a Unicode emoji each, in order),
 * as the account signed in now. The answer is that account's: after a
 * switch it is dropped, its refusal too (README, "Accounts"). `true` when it
 * went through for the person still here.
 */
export async function saveDeck(queryClient: QueryClient, emojis: string[]): Promise<boolean> {
  const account = currentAccount();
  if (!account) return false;
  try {
    const { items } = await account.api.service(emoji.EmojiService).setDeck({ emojis });
    if (!isActive(account)) return false;
    queryClient.setQueryData(
      emojiKeys.deck,
      create(emoji.GetDeckResponseSchema, { items, isDefault: false }),
    );
    return true;
  } catch (error) {
    if (isActive(account)) throw error;
    return false;
  }
}

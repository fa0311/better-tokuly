import type { QueryClient } from "@tanstack/react-query";
import { dropEndedTalks as dropEnded } from "@tokuly/core/chat/ended";
import { type DraftedKind, isAbout } from "@tokuly/core/drafts/gone";
import type { conversationClient } from "#/features/chat/api";
import { useSessionStore } from "#/stores/session";
import { draftsChanged, inMemory, memoryKey, readAll, takeUndecided, writeAll } from "./drafts";

/**
 * Drafts whose thing is gone. Apart from `./drafts`, as it is loaded when something goes
 * (`dropDraftsOf`), and not with every page.
 */

/** The keys of what is kept in memory for an account, as `draftKey` names them. */
function memoryKeys(userId: string): string[] {
  const ofAccount = memoryKey(userId, "");
  return [...inMemory.keys()]
    .filter((kept) => kept.startsWith(ofAccount))
    .map((kept) => kept.slice(ofAccount.length));
}

/** Takes away the drafts about what is gone for good: nobody could open it to find them. */
export function dropDrafts(userId: string, kind: DraftedKind, id: string): void {
  if (kind === "talk") takeUndecided(userId, id);
  for (const key of memoryKeys(userId))
    if (isAbout(key, kind, id)) inMemory.delete(memoryKey(userId, key));
  const all = Object.entries(readAll(userId));
  const others = all.filter(([key]) => !isAbout(key, kind, id));
  if (others.length < all.length) writeAll(userId, Object.fromEntries(others));
  draftsChanged();
}

/** The same for the talks that ended while this page was away, once the lists were read again. */
export const dropEndedTalks = (
  queryClient: QueryClient,
  client: typeof conversationClient,
  userId: string,
): Promise<void> =>
  dropEnded(queryClient, client, {
    keys: [...memoryKeys(userId), ...Object.keys(readAll(userId))],
    current: () => {
      const { state } = useSessionStore.getState();
      return state.status === "signedIn" && state.me.user?.id === userId;
    },
    drop: (conversationId) => dropDrafts(userId, "talk", conversationId),
  });

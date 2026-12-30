import type { chat } from "@tokuly/api";
import { isOver } from "@tokuly/core/chat";
import { isOfTalk } from "@tokuly/core/drafts";
import { inMemory, memoryKey, readAll, takeUndecided, writeAll } from "./drafts";

/**
 * Takes away the drafts of a talk that is over: nobody could open it to find them. Apart from
 * `./drafts`, as it is loaded when a talk goes, and not with every page.
 */
export function dropTalkDrafts(userId: string, event: chat.ConversationRemoved): void {
  if (!isOver(event)) return;
  const { conversationId } = event;
  takeUndecided(userId, conversationId);
  const ofAccount = memoryKey(userId, "");
  for (const kept of inMemory.keys())
    if (kept.startsWith(ofAccount) && isOfTalk(kept.slice(ofAccount.length), conversationId))
      inMemory.delete(kept);
  const all = Object.entries(readAll(userId));
  const others = all.filter(([key]) => !isOfTalk(key, conversationId));
  if (others.length < all.length) writeAll(userId, Object.fromEntries(others));
}

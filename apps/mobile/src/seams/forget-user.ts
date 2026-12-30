import type { QueryClient } from "@tanstack/react-query";
import blockForgetters from "#/generated/seams/forget-blocked-user";
import forgetters from "#/generated/seams/forget-user";
import { relationChanged } from "./relation-changed";

/**
 * Forgetting a person: what a feature does when a friendship ends — either
 * side unfriends or blocks, or deletes their account — so that nothing of
 * theirs stays on screen from the cache.
 *
 * A feature that keeps content of other people in its queries or stores
 * default-exports a function from `src/features/<area>/forget-user.ts`:
 *
 *   export default ((queryClient, userId) => {
 *     forgetUserNotes(queryClient, userId);
 *   }) satisfies ForgetUser;
 *
 * The `friendRemovedUserId` push calls `forgetUser(queryClient, userId)`
 * (`features/friends/data.ts`), which runs every one of them: a feature
 * never listens for it itself.
 */
export type ForgetUser = (queryClient: QueryClient, userId: string) => void;

/**
 * What only a block hides (their community posts, comments, search hits, them among likers and in rooms)
 * is forgotten from `src/features/<area>/forget-blocked-user.ts`, the same way. The viewer's own block runs
 * it (`forgetBlockedUser`): the block action here, and the `blockedUserId` push from their other devices,
 * which only the blocker receives. `friendRemovedUserId` never does: to the person blocked, a block must
 * look like an unfriend.
 */
export type ForgetBlockedUser = ForgetUser;

const FORGETTERS: ForgetUser[] = forgetters;

/** Takes everything of `userId` out of what this device has loaded. */
export function forgetUser(queryClient: QueryClient, userId: string): void {
  if (!userId) return;
  for (const forget of FORGETTERS) forget(queryClient, userId);
  relationChanged(queryClient);
}

/** After the viewer blocked `userId`: what an unfriend forgets, and what only a block hides. */
export function forgetBlockedUser(queryClient: QueryClient, userId: string): void {
  if (!userId) return;
  forgetUser(queryClient, userId);
  for (const forget of blockForgetters) forget(queryClient, userId);
}

import type { engagement } from "@tokuly/api";

/** What arrived in a thread and is not shown yet: each comment with the one it answers, empty on top of the thread. */
export type Waiting = ReadonlyMap<string, string>;

export const NONE_WAITING: Waiting = new Map();

/** How a thread stands before its reader when a comment arrives. */
export interface Standing {
  /** The reader's own comment is on its way: its push may come before its answer. */
  writing: boolean;
  /** The reader, when signed in. */
  myId: string | undefined;
  /** No comment is listed yet. */
  empty: boolean;
  /** The list starts below what is on screen. */
  below: boolean;
}

/**
 * Whether a comment that arrives is shown at once. One's own is; somebody else's only where that moves nothing
 * on screen (nobody wrote yet, or the list starts below it). Any other waits until the reader asks for it: a
 * comment behind a button over the start of the list, a reply behind one beside the number of replies.
 */
export function showsAtOnce(
  { author }: engagement.Comment,
  parentId: string,
  { writing, myId, empty, below }: Standing,
): boolean {
  if (writing && (author?.channel || (myId !== undefined && author?.user?.id === myId)))
    return true;
  return !parentId && (empty || below);
}

export const withWaiting = (waiting: Waiting, commentId: string, parentId: string): Waiting =>
  new Map(waiting).set(commentId, parentId);

/** Without what waits under `parentId`, or on top of the thread when it is empty: that is shown now. */
export function letIn(waiting: Waiting, parentId: string): Waiting {
  const rest = new Map([...waiting].filter(([, under]) => under !== parentId));
  return rest.size === waiting.size ? waiting : rest;
}

/** The comments of a list to show, and how many of it wait. */
export function shownOf<C extends { id: string }>(
  listed: readonly C[],
  waiting: Waiting,
): { shown: C[]; arrived: number } {
  const shown = listed.filter(({ id }) => !waiting.has(id));
  return { shown, arrived: listed.length - shown.length };
}

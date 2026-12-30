import type { engagement } from "@tokuly/api";

/**
 * Whether a comment that arrives is the reader's own, sent from here: its push may come before its
 * answer. `writing`: one is on its way. `myId`: the reader, when signed in.
 */
export const isOwnArriving = (
  { author }: engagement.Comment,
  { writing, myId }: { writing: boolean; myId: string | undefined },
): boolean =>
  writing && Boolean(author?.channel || (myId !== undefined && author?.user?.id === myId));

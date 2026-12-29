import type { chat } from "@tokuly/api";
import { type Cursors, hasRead } from "./reads";
import { isAnonymous } from "./shown";

/** What stands beside a message's bubble, in this order from the top. */
export interface Beside {
  pinned: boolean;
  /**
   * That others read it. `room`: nobody has yet, and its place is kept, so that nothing moves when
   * somebody does.
   */
  read: "said" | "room" | undefined;
  edited: boolean;
  /** Under the last of a run only: the others were sent at about the same time. */
  time: boolean;
}

/**
 * What a talk says beside each message: that it was read and edited beside the very message, the
 * time once for a run.
 */
export function besideOf(
  message: Pick<chat.Message, "pinned" | "deleted" | "editedAt">,
  { own, last, readers }: { own: boolean; last: boolean; readers: number },
): Beside {
  return {
    pinned: message.pinned,
    read: own && !message.deleted ? (readers > 0 ? "said" : "room") : undefined,
    edited: message.editedAt !== undefined && !message.deleted,
    time: last,
  };
}

/** How many others have read a message; a group without names says only the count. */
export function readersOf(
  conversation: chat.Conversation,
  message: Pick<chat.Message, "seq" | "readCount">,
  cursors: Cursors | undefined,
  myId: string,
): number {
  if (isAnonymous(conversation)) return message.readCount;
  return Object.entries(cursors ?? {}).filter(
    ([id, reads]) => id !== myId && hasRead(reads, message),
  ).length;
}

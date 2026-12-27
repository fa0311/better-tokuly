import type { chat } from "@tokuly/api";

/** How far a member has read, and since when they are there. */
export type Reads = Pick<chat.ReadCursor, "joinedSeq" | "readSeq">;

/** The same of one of them, as answers and events say it. */
export type CursorOf = Reads & Pick<chat.ReadCursor, "userId">;

/** A conversation's members → how far each has read. */
export type Cursors = Readonly<Record<string, Reads>>;

/**
 * Whether a member has read a message: one said before they came they have not, though their cursor starts
 * after it. The server's rule (`Reads` of its chat crate).
 */
export const hasRead = (reads: Reads | undefined, message: Pick<chat.Message, "seq">): boolean =>
  reads !== undefined && reads.joinedSeq < message.seq && message.seq <= reads.readSeq;

/** With what an answer or an event says of one member. Cursors only move forward: an answer that was on its way takes back no newer event. */
export function withCursor(
  cursors: Cursors = {},
  { userId, joinedSeq, readSeq }: CursorOf,
): Cursors {
  const held = cursors[userId];
  return held && held.readSeq >= readSeq
    ? cursors
    : { ...cursors, [userId]: { joinedSeq, readSeq } };
}

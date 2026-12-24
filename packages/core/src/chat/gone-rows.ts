import type { chat } from "@tokuly/api";
import { isGone } from "./expiry";
import { placeOf, type RowPlace, rowKey } from "./timeline";

/**
 * The room a message leaves in an open conversation when its time is over, so
 * that nothing being read moves: its row stays, empty and as tall as it was,
 * until it is out of view, and is not there when the conversation is opened
 * anew. Nothing of what the message said is kept: only where it stood.
 */
export interface GoneRow extends RowPlace {
  id: string;
  key: string;
  seq: bigint;
}

/** What a screen keeps while a conversation is open. */
export interface GoneRows {
  /** The window as last seen: what is missing from the next one is found by it. */
  seen: chat.Message[];
  rows: GoneRow[];
}

export const NO_GONE_ROWS: GoneRows = { seen: [], rows: [] };

/** After the window changed to `messages`: a row for each message that disappeared from it. */
export function goneRowsAfter(
  { seen, rows }: GoneRows,
  messages: chat.Message[],
  gone: (message: chat.Message) => boolean = isGone,
): GoneRows {
  const here = new Set(messages.map((message) => message.id));
  const missing = seen.filter((message) => !here.has(message.id));
  const over = missing.filter((message) => gone(message));
  // Another stretch of the conversation was read (a jump): its rows are drawn from the start.
  const elsewhere = missing.length > over.length && missing.length === seen.length;
  if (elsewhere) return { seen: messages, rows: [] };
  return {
    seen: messages,
    rows: [
      // One that a wrong clock took away too early is back.
      ...rows.filter((row) => !here.has(row.id)),
      ...over.map((message) => ({
        ...placeOf(message),
        id: message.id,
        key: rowKey(message),
        seq: message.seq,
      })),
    ],
  };
}

/** Without the rows that are out of view; `near`: the keys of the rows in view and next to it. */
export function goneRowsNear(held: GoneRows, near: ReadonlySet<string>): GoneRows {
  const rows = held.rows.filter((row) => near.has(row.key));
  return rows.length === held.rows.length ? held : { ...held, rows };
}

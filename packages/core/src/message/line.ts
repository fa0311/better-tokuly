/**
 * What can be done to a message, in the order its menu lists it. A room says which of these a line
 * has; no room puts one somewhere else or calls it something else. What cannot be taken back, or
 * lands on somebody, stands at the end.
 */
export const LINE_ACTIONS = [
  "reply",
  "copy",
  "translate",
  "hideTranslation",
  "edit",
  "history",
  "forward",
  "pin",
  "unpin",
  "lock",
  "unlock",
  "announce",
  "unannounce",
  "readBy",
  "reactions",
  "share",
  "reveal",
  "hide",
  "report",
  "block",
  "restrict",
  "delete",
] as const;

export type LineActionKey = (typeof LINE_ACTIONS)[number];

const DANGER: ReadonlySet<LineActionKey> = new Set(["block", "restrict", "delete"]);

/** Whether an action is shown as one to think about. */
export const isGrave = (key: LineActionKey): boolean => DANGER.has(key);

/** What a line has, in the menu's order; several of one key (ways to share) keep theirs. */
export function inMenuOrder<A extends { key: LineActionKey }>(actions: readonly A[]): A[] {
  return [...actions].sort((a, b) => LINE_ACTIONS.indexOf(a.key) - LINE_ACTIONS.indexOf(b.key));
}

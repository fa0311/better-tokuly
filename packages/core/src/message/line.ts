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

/** What takes the place of what, once it was done: by the viewer, or by somebody else meanwhile. */
const TURNS: readonly (readonly [LineActionKey, LineActionKey])[] = [
  ["translate", "hideTranslation"],
  ["pin", "unpin"],
  ["lock", "unlock"],
  ["announce", "unannounce"],
];

const placeOf = (key: LineActionKey): LineActionKey =>
  TURNS.find((turn) => turn.includes(key))?.[0] ?? key;

/**
 * The entries of a menu that is open, brought to what the line offers `now`: each keeps the place it was
 * opened with, says what it does now, and is `over` where that can no longer be done. What came to be
 * possible meanwhile would move the others: it is there when the menu is opened again.
 */
export function followedMenu<A extends { key: LineActionKey }>(
  opened: readonly A[],
  now: readonly A[],
): { action: A; over: boolean }[] {
  const left = [...now];
  return opened.map((action) => {
    const at = left.findIndex(({ key }) => placeOf(key) === placeOf(action.key));
    const [found] = at < 0 ? [] : left.splice(at, 1);
    return { action: found ?? action, over: found === undefined };
  });
}

import { type Standing, showsAtOnce } from "../arrivals";

/**
 * How the row of who posted today stands over the map: `unknown` before that was read, so what is under it is
 * held back; `absent`; `waits` behind a word at the end of the status line; `there`, for good: once
 * there it keeps its room, also when the last of it leaves.
 */
export interface RowStands {
  stands: "unknown" | "absent" | "waits" | "there";
  /** Something of the viewer's own is in it. */
  own: boolean;
}

export const ROW_UNKNOWN: RowStands = { stands: "unknown", own: false };

export interface RowNow {
  /** How many posts it has, and whether one is the viewer's. */
  posts: number;
  own: boolean;
  /** It is still read: somebody may come in. */
  isPending: boolean;
  /** What is under it has to be pressed now (an SOS): it is seen at once, and nothing pushes it down. */
  urgent: boolean;
  /** The word it waits behind was pressed. */
  asked: boolean;
}

/**
 * How it stands now, after `before`. Read for the first time it comes with what is under it. After that it is
 * something that arrives (`@tokuly/core/arrivals`): shown at once where that moves nothing. `under` looks at what
 * is on screen, so it is asked only when it matters.
 */
export function rowStands(
  before: RowStands,
  { posts, own, isPending, urgent, asked }: RowNow,
  under: () => Pick<Standing, "empty" | "below">,
): RowStands {
  if (before.stands === "there") return before;
  const now = (stands: RowStands["stands"]): RowStands =>
    before.stands === stands && before.own === own ? before : { stands, own };
  if (isPending && !urgent && before.stands === "unknown") return before;
  // Read again, it is what it was.
  if (isPending && before.stands !== "unknown") return before;
  if (posts === 0 || isPending) return now("absent");
  if (asked || (before.stands === "unknown" && !urgent)) return now("there");
  const { empty, below } = under();
  const arrivedOwn = own && !before.own && !urgent && before.stands !== "unknown";
  return now(showsAtOnce({ own: arrivedOwn, empty, below }) ? "there" : "waits");
}

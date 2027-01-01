/** What was decided in a list since it was opened. */
export interface Decided<T> {
  /** What was listed then (a filter, a search). */
  readonly list: string;
  /** The rows as they were drawn when the last of it was decided, or its button pressed. */
  readonly was: readonly T[];
  /** What is said of each that was decided, by its key; nothing yet while the answer is on its way. */
  readonly said: ReadonlyMap<string, string | undefined>;
}

/**
 * The rows of `now` with those of `was`, the list as it was drawn, that were decided since and are in it no more:
 * each stands where it stood, behind the row that was before it.
 */
export function withDecided<T>(
  now: readonly T[],
  was: readonly T[],
  decided: Decided<T>["said"],
  keyOf: (row: T) => string,
): readonly T[] {
  const rows = [...now];
  const places = new Set(now.map(keyOf));
  let before: string | undefined;
  for (const row of was) {
    const key = keyOf(row);
    if (!places.has(key)) {
      if (!decided.has(key)) continue;
      rows.splice(
        before === undefined ? 0 : rows.findIndex((at) => keyOf(at) === before) + 1,
        0,
        row,
      );
      places.add(key);
    }
    before = key;
  }
  return rows;
}

/** Around the request that answers a row: the row has its place from the press on, until the answer is there. */
export type Hold = <R>(answer: Promise<R>) => Promise<R>;

/** A list whose decided rows stay where they are, as each app's `useDecided` gives it. */
export interface DecidedList<T> {
  rows: readonly T[];
  /** What was decided on `row` here, in words. */
  saidOf(row: T): string | undefined;
  /**
   * Whether the answer to `row` is on its way: its buttons take no press then. The other rows' do: who has answered one
   * goes on to the next, also while the list is read again.
   */
  sendingOf(row: T): boolean;
  /**
   * Around the request that answers `rows`: they have their places from the press on, for the list may hear of the
   * decision before the answer is there (realtime news, another request), and a row that goes for a moment moves the
   * others. They stay until `decide`, and are as the list has them if it is refused (it rejects, or says `false`).
   */
  hold: <R>(answer: Promise<R>, ...rows: T[]) => Promise<R>;
  /** Called when the server took the decision, before the list is read again; `row` as it is from then on. */
  decide(row: T, said: string): void;
}

/**
 * The list `now` with what was decided in it (`last`, which `change` keeps). `list` names what is listed: another
 * one begins without them. `keyOf` names a row as it waits now: one that is handed in again is another.
 */
export function decidedList<T>(
  { now, keyOf, list }: { now: readonly T[]; keyOf: (row: T) => string; list: string },
  last: Decided<T> | undefined,
  change: (next: (last: Decided<T> | undefined) => Decided<T> | undefined) => void,
): DecidedList<T> {
  const drawn = (of: Decided<T> | undefined) =>
    of?.list === list ? withDecided(now, of.was, of.said, keyOf) : now;
  /** `row` has its place from now on, and `said` where its buttons were. */
  const keep = (row: T, said: string | undefined) =>
    change((before) => {
      const key = keyOf(row);
      return {
        list,
        was: drawn(before).map((at) => (keyOf(at) === key ? row : at)),
        said: new Map(before?.list === list ? before.said : []).set(key, said),
      };
    });
  /** The list alone says again whether `row` is in it, unless it was decided. */
  const letGo = (row: T) =>
    change((before) => {
      const key = keyOf(row);
      if (!before?.said.has(key) || before.said.get(key) !== undefined) return before;
      const said = new Map(before.said);
      said.delete(key);
      return { ...before, said };
    });
  return {
    rows: drawn(last),
    saidOf: (row) => (last?.list === list ? last.said.get(keyOf(row)) : undefined),
    sendingOf: (row) =>
      last?.list === list && last.said.has(keyOf(row)) && last.said.get(keyOf(row)) === undefined,
    hold: async (answer, ...asked) => {
      for (const row of asked) keep(row, undefined);
      try {
        const taken = await answer;
        if (taken === false) asked.forEach(letGo);
        return taken;
      } catch (error) {
        asked.forEach(letGo);
        throw error;
      }
    },
    decide: keep,
  };
}

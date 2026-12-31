import { Check } from "lucide-react";
import { type ReactNode, useState } from "react";
import { cn } from "#/lib/cn";

/**
 * The rows of `now` with those of `was`, the list as it was drawn, that were decided since (or are being: without words)
 * and are in it no more: each stands where it stood, behind the row that was before it.
 */
export function withDecided<T>(
  now: readonly T[],
  was: readonly T[],
  decided: ReadonlyMap<string, string | undefined>,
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

/**
 * A list whose rows leave it once they are decided (what waits for a review). The next row would come under the
 * finger that has just decided, so a decided one stays where it is and says what was decided (`DecisionPlace`), until
 * the list is opened again. The list may hear of the decision before the one who made it does (realtime news, another
 * request): the request goes through `hold`, which keeps the row as it is until then. `list` names what is listed (a filter, a search): another one begins without them.
 * `keyOf` names a row as it waits now: one that is handed in again is another.
 */
export function useDecided<T>(
  now: readonly T[],
  keyOf: (row: T) => string,
  list = "",
): {
  rows: readonly T[];
  /** What was decided on `row` here, in words. */
  saidOf(row: T): string | undefined;
  /** Around the request that answers `rows`: they stay until `decide`, and are as the list has them if it is refused
   * (it rejects, or says `false`). */
  hold<R>(answer: Promise<R>, ...rows: T[]): Promise<R>;
  /** Called when the server took the decision, before the list is read again; `row` as it is from then on. */
  decide(row: T, said: string): void;
} {
  const [last, setLast] = useState<{
    list: string;
    was: readonly T[];
    said: Map<string, string | undefined>;
  }>();
  const here = last?.list === list ? last : undefined;
  const rows = here ? withDecided(now, here.was, here.said, keyOf) : now;
  /** `row` has its place from now on, and `said` where its buttons were. */
  const keep = (row: T, said: string | undefined) =>
    setLast((before) => {
      const same = before?.list === list ? before : undefined;
      const drawn = same ? withDecided(now, same.was, same.said, keyOf) : now;
      const key = keyOf(row);
      return {
        list,
        was: drawn.map((at) => (keyOf(at) === key ? row : at)),
        said: new Map(same?.said).set(key, said),
      };
    });
  /** The list alone says again whether `row` is in it, unless it was decided. */
  const letGo = (row: T) =>
    setLast((before) => {
      const key = keyOf(row);
      if (!before?.said.has(key) || before.said.get(key) !== undefined) return before;
      const said = new Map(before.said);
      said.delete(key);
      return { ...before, said };
    });
  return {
    rows,
    saidOf: (row) => here?.said.get(keyOf(row)),
    hold: async (answer, ...asked) => {
      for (const row of asked) keep(row, undefined);
      try {
        const said = await answer;
        if (said === false) asked.forEach(letGo);
        return said;
      } catch (error) {
        asked.forEach(letGo);
        throw error;
      }
    },
    decide: keep,
  };
}

/** Around what decides on a row: once it is decided (`said`), the words stand there, in the same room. */
export function DecisionPlace({
  said,
  className,
  children,
}: {
  said: string | undefined;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("relative", className)}>
      <div className={said === undefined ? undefined : "invisible"}>{children}</div>
      {said !== undefined && (
        <p
          className="absolute inset-0 flex items-center gap-2 font-bold text-ink-soft"
          data-testid="decided"
        >
          <Check className="size-5 shrink-0" aria-hidden />
          <span className="min-w-0 break-words">{said}</span>
        </p>
      )}
    </div>
  );
}

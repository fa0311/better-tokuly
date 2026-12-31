import { Check } from "lucide-react";
import { type ReactNode, useState } from "react";
import { cn } from "#/lib/cn";

/**
 * The rows of `now` with those of `was`, the list as it was drawn, that were decided since and are in it no more:
 * each stands where it stood, behind the row that was before it.
 */
export function withDecided<T>(
  now: readonly T[],
  was: readonly T[],
  decided: ReadonlyMap<string, string>,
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

/**
 * A list whose rows leave it once they are decided (what waits for a review). The next row would come under the
 * finger that has just decided, so a decided one stays where it is and says what was decided (`DecisionPlace`), until
 * the list is opened again. `list` names what is listed (a filter, a search): another one begins without them.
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
  /**
   * Called when the server took the decision, before the list is read again; `row` as it is from then on. Where the
   * list may hear of it before the answer is there, it is the `decide` of when the button was pressed (`onMutate`).
   */
  decide(row: T, said: string): void;
} {
  const [last, setLast] = useState<{
    list: string;
    was: readonly T[];
    said: Map<string, string>;
  }>();
  const here = last?.list === list ? last : undefined;
  const rows = here ? withDecided(now, here.was, here.said, keyOf) : now;
  return {
    rows,
    saidOf: (row) => here?.said.get(keyOf(row)),
    decide: (row, said) =>
      setLast((before) => {
        const same = before?.list === list ? before : undefined;
        const drawn = same ? withDecided(now, same.was, same.said, keyOf) : now;
        const key = keyOf(row);
        return {
          list,
          was: drawn.map((at) => (keyOf(at) === key ? row : at)),
          said: new Map(same?.said).set(key, said),
        };
      }),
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

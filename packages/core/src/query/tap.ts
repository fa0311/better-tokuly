import type { QueryClient, QueryKey } from "@tanstack/query-core";
import { pushAfter, pushToAll, type Update } from "./journal";

/** One place a thing is held in: the queries under a key, and how a change of the thing changes what they hold. */
export interface HeldIn<T> {
  queryKey: QueryKey;
  // Each place holds data of its own type; what changes nothing gives back the same data.
  change(data: never, patch: (thing: T) => T): unknown;
}

/** Changes a thing wherever it is held, as a push does. */
export function patchHeld<T>(
  queryClient: QueryClient,
  held: readonly HeldIn<T>[],
  patch: (thing: T) => T,
): void {
  for (const { queryKey, change } of held)
    pushToAll<unknown>(queryClient, queryKey, changing(change, patch));
}

const changing =
  <T>(change: HeldIn<T>["change"], patch: (thing: T) => T): Update<unknown> =>
  (data) =>
    change(data as never, patch) as NonNullable<unknown>;

/** `patchHeld` for what `read` decides: it lands under the pushes made while that is on its way. */
async function patchHeldAfter<T>(
  queryClient: QueryClient,
  held: readonly HeldIn<T>[],
  read: Promise<(thing: T) => T>,
): Promise<void> {
  await Promise.all(
    held.flatMap(({ queryKey, change }) =>
      queryClient
        .getQueryCache()
        .findAll({ queryKey })
        .map((query) =>
          pushAfter<unknown>(queryClient, query.queryKey, async () => changing(change, await read)),
        ),
    ),
  );
}

/** How a client sends one request as the account that tapped; `undefined` where that is nobody any more. */
export type SentAs = <A>(send: () => Promise<A>) => Promise<A | undefined>;

/** The taps on one thing from the first on its way until none is: they come to one state. */
interface Taps {
  /** What the server last said of it: before them, or in answer to the newest one that was answered. */
  said: (thing: never) => unknown;
  /** Which of them that answer was to. */
  saidTo: number;
  count: number;
  underWay: number;
  over: boolean;
  settle(): void;
  /** What the server last said is in the place of the guesses. */
  settled: Promise<void>;
}
const underWay = new WeakMap<QueryClient, Map<string, Taps>>();

/** The reads on their way that a tap on what they read takes the word from (`readUntapped`). */
const readings = new WeakMap<QueryClient, Set<{ name: string; tapped: boolean }>>();

/**
 * What `read` answers of a thing that is tapped under `name`, with no tap on it on its way meanwhile: whether an
 * answer from beside a tap counts that tap, nobody knows. It waits for those there are, and reads again after one
 * that came while it read.
 */
export async function readUntapped<A>(
  queryClient: QueryClient,
  name: string,
  read: () => Promise<A>,
): Promise<A> {
  const all = readings.get(queryClient) ?? new Set();
  readings.set(queryClient, all);
  for (;;) {
    await underWay.get(queryClient)?.get(name)?.settled;
    const reading = { name, tapped: false };
    all.add(reading);
    try {
      const answer = await read();
      if (!reading.tapped) return answer;
    } finally {
      all.delete(reading);
    }
  }
}

function tapsOn<T>(
  queryClient: QueryClient,
  name: string,
  held: readonly HeldIn<T>[],
  before: (thing: T) => T,
): Taps {
  const all = underWay.get(queryClient) ?? new Map<string, Taps>();
  underWay.set(queryClient, all);
  for (const reading of readings.get(queryClient) ?? [])
    if (reading.name === name) reading.tapped = true;
  const there = all.get(name);
  if (there) return there;
  let end = () => {};
  const ended = new Promise<void>((resolve) => {
    end = resolve;
  });
  const taps: Taps = {
    said: before,
    saidTo: 0,
    count: 0,
    underWay: 0,
    over: false,
    settle: () => {
      taps.over = true;
      all.delete(name);
      end();
    },
    settled: patchHeldAfter(
      queryClient,
      held,
      ended.then(() => taps.said as (thing: T) => T),
    ),
  };
  all.set(name, taps);
  return taps;
}

/**
 * A tap that the server confirms. It shows at once (`guess`), what the server answers takes its place, and a
 * refusal puts back what the server last said (`before`, or its answer to an earlier tap on the same `name`)
 * and is thrown on. What is pushed while the request is on its way is newer than either, and stays. `send`
 * resolves to nothing where nobody is there to send it for: that is a refusal without a word.
 */
export async function tap<T, A>(
  queryClient: QueryClient,
  name: string,
  held: readonly HeldIn<T>[],
  {
    guess,
    answered,
    before,
  }: { guess(thing: T): T; answered(answer: A): (thing: T) => T; before(thing: T): T },
  send: () => Promise<A | undefined>,
): Promise<void> {
  const taps = tapsOn(queryClient, name, held, before);
  taps.count += 1;
  taps.underWay += 1;
  const nth = taps.count;
  // A guess is worth nothing once the server has spoken, to a read that lands later either.
  patchHeld<T>(queryClient, held, (thing) => (taps.over ? thing : guess(thing)));
  try {
    const answer = await send();
    if (answer !== undefined && nth > taps.saidTo) {
      taps.said = answered(answer);
      taps.saidTo = nth;
    }
  } finally {
    taps.underWay -= 1;
    if (taps.underWay === 0) {
      taps.settle();
      await taps.settled;
    }
  }
}

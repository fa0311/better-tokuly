import DataLoader from "dataloader";

/** How long the first call waits for the others of the same moment. */
const TOGETHER_MS = 10;

/**
 * `load(key)` for things a list reads one by one, every card of it being drawn: the calls of one
 * moment travel as one request, at most `atOnce` keys in each, and whoever asks for the same key in
 * that moment shares one answer. `ask` gives back one value per key, in their order.
 *
 * Nothing is remembered beyond the moment (what was read lives in the query cache): a key asked for
 * after its request went out is read again.
 */
export function together<Key, Value>(
  ask: (keys: readonly Key[]) => Promise<Value[]>,
  { atOnce, sameAs }: { atOnce: number; sameAs: (key: Key) => string },
): (key: Key) => Promise<Value> {
  const waiting = new Map<string, Promise<Value>>();
  const loader = new DataLoader<Key, Value, string>(
    (keys) => {
      waiting.clear();
      return ask(keys);
    },
    {
      maxBatchSize: atOnce,
      batchScheduleFn: (send) => setTimeout(send, TOGETHER_MS),
      cacheKeyFn: sameAs,
      cacheMap: waiting,
    },
  );
  return (key) => loader.load(key);
}

import { useEffect, useRef } from "react";
import { realtime } from "#/lib/realtime";

/**
 * A connection may follow 64 topics, shared with whatever else the app
 * follows: cards stop a little short of that, and one beyond the budget shows
 * what it loaded.
 */
const TOPIC_BUDGET = 44;
/** A card must stay this long before it follows its topic: flicking through a list follows nothing. */
const SETTLE_MS = 350;
const followed = new Map<string, number>();

/**
 * Follows a realtime topic while the calling card is mounted, within the
 * budget; the web's `useCardTopic`. Several cards may follow the same topic;
 * nothing happens without one. `readAgain` runs whenever the topic takes
 * effect (again after a reconnect) and when it is refused (the viewer may no
 * longer see the thing): what the card shows may have changed in between.
 */
export function useCardTopic(topic: string | undefined, readAgain?: () => void): void {
  const latestReadAgain = useRef(readAgain);
  useEffect(() => {
    latestReadAgain.current = readAgain;
  });
  useEffect(() => {
    if (!topic) return;
    let release: (() => void) | undefined;
    const timer = setTimeout(() => {
      const count = followed.get(topic) ?? 0;
      if (count === 0 && followed.size >= TOPIC_BUDGET) return;
      followed.set(topic, count + 1);
      const client = realtime();
      const subscription = client.subscribe(topic, {
        onSubscribed: () => latestReadAgain.current?.(),
        onRevoked: () => latestReadAgain.current?.(),
      });
      client.start();
      release = () => {
        subscription.release();
        const remaining = (followed.get(topic) ?? 1) - 1;
        if (remaining > 0) followed.set(topic, remaining);
        else followed.delete(topic);
      };
    }, SETTLE_MS);
    return () => {
      clearTimeout(timer);
      release?.();
    };
  }, [topic]);
}

import { letIn, NONE_WAITING, shownOf, type Waiting, withWaiting } from "@tokuly/core/arrivals";
import { type RefObject, useRef, useState } from "react";
import { type HostInstance, Pressable, Text } from "react-native";
import { Sticks, useBackTo } from "#/components/sticks";

/**
 * A list whose newest is on top, read while more arrives (`@tokuly/core/arrivals`). Whoever hears of an
 * arrival that `showsAtOnce` does not let in calls `waits` before it is listed; `shown` is what to draw.
 * `of`: which list it is; another order or filter begins with nothing waiting.
 */
export function useArrivals<T extends { id: string }>(listed: readonly T[], of = "") {
  const [held, setHeld] = useState({ of, waiting: NONE_WAITING as Waiting<T> });
  const waiting = held.of === of ? held.waiting : NONE_WAITING;
  const change = (next: (waiting: Waiting<T>) => Waiting<T>) =>
    setHeld((before) => ({ of, waiting: next(before.of === of ? before.waiting : NONE_WAITING) }));
  const { shown, arrived } = shownOf(listed, waiting);
  // Everything that was there went: what waits moves nothing any more.
  if (arrived > 0 && shown.length === 0) change((before) => letIn(before));
  return {
    shown,
    arrived,
    waiting,
    /** One is about to be listed, on top or under the one `under` names, and is not shown yet. */
    waits: (id: string, under = "") => change((before) => withWaiting(before, id, under, shown)),
    /** Shows what waits under `under`, or on top of the list without one. */
    letIn: (under = "") => change((before) => letIn(before, under)),
  };
}

/**
 * The line over a list for the word that says how many wait (`label`, nothing while none do), which shows them on a
 * press and goes back to the line. It has its height from the first frame, so the word covers no control of the first row and nothing moves as
 * it comes or goes. Further down the word stays in view under the top edge (`Sticks`), as far as `within` goes.
 */
export function ArrivedPill({
  label,
  within,
  end = false,
  className = "",
  onShow,
  testID,
}: {
  label: string | false;
  within?: RefObject<HostInstance | null>;
  /** The word stands at the end of the line, after what else is in it. */
  end?: boolean;
  className?: string;
  onShow(): void;
  testID: string;
}) {
  const line = useRef<HostInstance>(null);
  const back = useBackTo(line);
  return (
    <Sticks line={line} within={within} className={`h-[40px] ${className}`}>
      {label !== false && (
        <Pressable
          testID={testID}
          accessibilityRole="button"
          onPress={() => {
            onShow();
            back();
          }}
          className={`h-[40px] justify-center rounded-full bg-brand px-4 ${end ? "self-end" : "self-center"}`}
        >
          <Text className="font-black text-on-brand">{label}</Text>
        </Pressable>
      )}
    </Sticks>
  );
}

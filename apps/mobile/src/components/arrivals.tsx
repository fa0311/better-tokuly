import { letIn, NONE_WAITING, shownOf, type Waiting, withWaiting } from "@tokuly/core/arrivals";
import { useState } from "react";
import { Pressable, Text } from "react-native";

/** How tall a line is that `ArrivedPill` stands in. */
export const ARRIVED_LINE = 52;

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
 * Says how many wait, over the start of the list, where it takes no room, and shows them on a press. `inLine`:
 * it is part of the line over the rows, which has the height for it from the start (`ARRIVED_LINE`), for rows
 * that are pressed as a whole.
 */
export function ArrivedPill({
  label,
  inLine = false,
  onShow,
  testID,
}: {
  label: string;
  inLine?: boolean;
  onShow(): void;
  testID: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={() => onShow()}
      className={`justify-center rounded-full bg-brand px-4 ${inLine ? "" : "absolute top-2 z-10 self-center"}`}
      style={{ minHeight: 40 }}
    >
      <Text className="font-black text-on-brand">{label}</Text>
    </Pressable>
  );
}

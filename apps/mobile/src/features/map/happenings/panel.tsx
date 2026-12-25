import { useEffect, useState } from "react";
import { View } from "react-native";
import { isReplaying } from "../replay-store";
import type { OpensOnMap } from "./open";
import { HappeningLines } from "./row";
import { markOpened, useHappenings, useShown } from "./store";

/**
 * Everything at one pin or place, or on the whole map (`ids` unset). What left
 * the layer (a pin no longer seen) is not listed either; with the last of it
 * the list closes.
 */
export function HappeningsPanel({
  ids,
  onEmpty,
  ...opens
}: {
  ids: readonly string[] | undefined;
  onEmpty(): void;
} & OpensOnMap) {
  const shown = useShown();
  const things = ids ? shown.filter((thing) => ids.includes(thing.id)) : shown;
  // What was new as the list opened stays marked while it is read; on the map it no longer is.
  const [unseen] = useState(() => (isReplaying() ? undefined : useHappenings.getState().unseen));
  const listed = things.map(({ id }) => id).join();
  useEffect(() => {
    if (listed) markOpened(listed.split(","));
  }, [listed]);
  const empty = things.length === 0;
  useEffect(() => {
    if (empty) onEmpty();
  }, [empty, onEmpty]);
  return (
    <View testID="happenings-panel">
      <HappeningLines things={things} unseen={unseen} {...opens} />
    </View>
  );
}

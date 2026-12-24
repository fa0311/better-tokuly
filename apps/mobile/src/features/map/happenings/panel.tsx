import { useEffect } from "react";
import { View } from "react-native";
import type { OpensOnMap } from "./open";
import { HappeningLines } from "./row";
import { useHappenings } from "./store";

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
  const { shown } = useHappenings((state) => state.layer);
  const things = ids ? shown.filter((thing) => ids.includes(thing.id)) : shown;
  const empty = things.length === 0;
  useEffect(() => {
    if (empty) onEmpty();
  }, [empty, onEmpty]);
  return (
    <View testID="happenings-panel">
      <HappeningLines things={things} {...opens} />
    </View>
  );
}

import { useEffect } from "react";
import { View } from "react-native";
import { HappeningRow } from "./row";
import { useHappenings } from "./store";

/**
 * Everything at one pin or place, or on the whole map (`ids` unset). What left
 * the layer (a pin no longer seen) is not listed either; with the last of it
 * the list closes.
 */
export function HappeningsPanel({
  ids,
  onEmpty,
  onReel,
}: {
  ids: readonly string[] | undefined;
  onEmpty(): void;
  /** Something without a screen of its own plays in this person's reel. */
  onReel(userId: string): void;
}) {
  const { shown } = useHappenings((state) => state.layer);
  const things = ids ? shown.filter((thing) => ids.includes(thing.id)) : shown;
  const empty = things.length === 0;
  useEffect(() => {
    if (empty) onEmpty();
  }, [empty, onEmpty]);
  return (
    <View testID="happenings-panel" className="gap-1">
      {things.map((thing) => (
        <HappeningRow key={thing.id} thing={thing} onReel={onReel} />
      ))}
    </View>
  );
}

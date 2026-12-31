import { type ReactNode, useRef } from "react";
import { type HostInstance, View } from "react-native";
import { useStandsOnTop } from "#/components/stands-on-top";

/**
 * What comes and goes under the head of a page that keeps its foot (`useKeepsFoot`): a live's pinned message, its
 * gifts, a poll. The small player of a call keeps its one place under the head, whatever is here; this lies below
 * the player, and toasts below this. Mount it only while there is something in it. `room`: the page's
 * `useRoomUnderHead`, which the lines have at their start while this is not there.
 */
export function BelowPlayer({ room, children }: { room: number; children: ReactNode }) {
  const box = useRef<HostInstance>(null);
  const onLayout = useStandsOnTop(box, { comes: true });
  return (
    <View
      ref={box}
      collapsable={false}
      testID="below-player"
      onLayout={onLayout}
      style={{ paddingTop: room }}
    >
      {children}
    </View>
  );
}

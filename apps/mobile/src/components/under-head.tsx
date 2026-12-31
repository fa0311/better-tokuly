import { Children, type ReactNode, useRef } from "react";
import { type HostInstance, View } from "react-native";
import { useStandsOnTop } from "#/components/stands-on-top";
import { useRoomUnderHead } from "#/components/urgent";

/**
 * What is under the head of a page that keeps its foot (`useKeepsFoot`), where the small player of a call has its one
 * place. `over`: what comes and goes there (a live's pinned message, a poll, the bars of a talk), each of them nothing
 * while it is not there; it lies below the player, and toasts below it. `children`: the lines, which are given how
 * much they keep free at their start, so that the first of them begins below the player where nothing lies over them.
 */
export function UnderHead({
  over,
  children,
}: {
  over: readonly ReactNode[];
  children(room: number): ReactNode;
}) {
  const under = useRoomUnderHead();
  // Without what is not there.
  const there = Children.toArray(over);
  return (
    <>
      {there.length > 0 && <BelowPlayer room={under}>{there}</BelowPlayer>}
      {children(there.length > 0 ? 0 : under)}
    </>
  );
}

/** The head says where it ends without this, and the toasts go by this too. */
function BelowPlayer({ room, children }: { room: number; children: ReactNode }) {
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

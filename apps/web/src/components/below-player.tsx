import type { ReactNode } from "react";
import { useTakesRoom } from "#/lib/toast-room";

/**
 * What comes and goes under the head of a page that keeps its foot (`useHeadOfPage`): a live's pinned message, its
 * gifts, a poll. The head tells where it ends without this, so the small player of a call keeps its one place under
 * it, and this lies below the player, and toasts below this. Mount it only while there is something in it.
 * `room`: the page's `useRoomUnderHead`, which the lines have at their start while this is not there.
 */
export function BelowPlayer({ room, children }: { room: number; children: ReactNode }) {
  return (
    <div
      ref={useTakesRoom<HTMLDivElement>("below")}
      // On a short screen it scrolls in what the lines leave it, and the field under them stays.
      className="scrollbar-none min-h-0 shrink overflow-y-auto"
      style={{ paddingTop: room }}
      data-testid="below-player"
    >
      {children}
    </div>
  );
}

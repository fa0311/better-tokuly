import { useQueryClient } from "@tanstack/react-query";
import { callAgain, type Told } from "@tokuly/core/actions";
import type { ReactNode } from "react";
import { Button, type ButtonProps } from "#/components/ui/button";
import { useReason } from "#/features/engagement/action-tiles";
import { cn } from "#/lib/cn";
import { explain } from "#/lib/say";
import { startCall, useCallSession } from "./session";

/**
 * Calls again where a call is over (`callAgain` of `@tokuly/core/actions`): not there where the
 * viewer may start none, dimmed while they are in another or the server has not said whether it has
 * calls, which pressing it then says.
 */
export function CallAgain({
  conversationId,
  video,
  calls,
  reading = false,
  label,
  children,
  className,
  ...look
}: {
  conversationId: string;
  video: boolean;
  /** Whether the viewer may start one there. */
  calls: Told;
  /** The server is being asked for the first time (`useFeature`): the room is kept, unseen. */
  reading?: boolean;
  /** Its name for a screen reader, where it shows an icon only. */
  label?: string;
  children: ReactNode;
} & Pick<ButtonProps, "size" | "className">) {
  const queryClient = useQueryClient();
  const inCall = useCallSession((state) => state.active !== null);
  const slot = callAgain(conversationId, { calls, inCall }, "web");
  const reasonOf = useReason(slot ? [slot] : []);
  if (!slot) return null;
  const refused = reasonOf(slot);
  return (
    <Button
      {...look}
      variant="ghost"
      aria-label={label}
      aria-disabled={refused ? true : undefined}
      aria-description={refused}
      className={cn(reading ? "invisible" : refused && "opacity-55", className)}
      onClick={() =>
        refused ? void explain(refused) : void startCall(queryClient, conversationId, video)
      }
    >
      {children}
    </Button>
  );
}

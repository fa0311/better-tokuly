import { useQueryClient } from "@tanstack/react-query";
import { callAgain } from "@tokuly/core/actions";
import type { ReactNode } from "react";
import { Button, type ButtonProps } from "#/components/ui/button";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { startCall, useCallSession } from "./session";

/**
 * Calls again where a call is over (`callAgain` of `@tokuly/core/actions`): not there where the
 * viewer may start none, dimmed while they are in another, which pressing it then says.
 */
export function CallAgain({
  conversationId,
  video,
  may,
  label,
  children,
  className,
  ...look
}: {
  conversationId: string;
  video: boolean;
  may: boolean;
  /** Its name for a screen reader, where it shows an icon only. */
  label?: string;
  children: ReactNode;
} & Pick<ButtonProps, "size" | "className">) {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const inCall = useCallSession((state) => state.active !== null);
  const slot = callAgain(conversationId, { may, inCall }, "web");
  if (!slot) return null;
  return (
    <Button
      {...look}
      variant="ghost"
      aria-label={label}
      aria-disabled={slot.dimmed ? true : undefined}
      aria-description={slot.dimmed && t("call.toast.busy")}
      className={cn(slot.dimmed && "opacity-55", className)}
      onClick={() => void startCall(queryClient, conversationId, video)}
    >
      {children}
    </Button>
  );
}

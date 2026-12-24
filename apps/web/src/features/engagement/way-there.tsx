import { type ReactNode, Suspense, useState } from "react";
import { onDemand } from "#/components/on-demand";

// The map's code is large: it loads when somebody sets out for the first time.
const StartTripDialog = onDemand(
  () => import("#/features/map").then((module) => module.StartTripDialog),
  "toast",
);

/**
 * 「向かう」 to a place or a point, wherever its thing is shown: how to go is asked, and the trip starts. Render
 * `dialog` once; `open` is the action's own function.
 */
export function useWayThere(
  to: { placeId?: string; lat: number; lng: number; name: string } | undefined,
): {
  open(): void;
  dialog: ReactNode;
} {
  const [open, setOpen] = useState(false);
  // Kept mounted after the first opening, so the dialog can animate out.
  const [used, setUsed] = useState(false);
  return {
    open: () => {
      setUsed(true);
      setOpen(true);
    },
    dialog:
      used && to ? (
        <Suspense fallback={null}>
          <StartTripDialog
            open={open}
            onOpenChange={setOpen}
            destination={{
              name: to.name,
              target: to.placeId
                ? { case: "placeId", value: to.placeId }
                : { case: "position", value: { lat: to.lat, lng: to.lng } },
            }}
          />
        </Suspense>
      ) : null,
  };
}

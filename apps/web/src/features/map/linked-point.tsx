import { placeEmoji } from "@tokuly/core/places";
import { MapPinned } from "lucide-react";
import type { ReactNode } from "react";
import { MapPin } from "./map-view";
import { useMapUi } from "./ui-store";

/** Where the place or the point is whose sheet is open. */
export function LinkedPointMarker() {
  const top = useMapUi((state) => state.stack.at(-1));
  if (top?.kind === "point") return <Mark at={top.point} icon={<MapPinned className="size-5" />} />;
  if (top?.kind !== "place" || !top.place.center) return null;
  return <Mark at={top.place.center} icon={placeEmoji(top.place)} />;
}

/** Not a control: a tap goes through it to what is below. */
function Mark({ at, icon }: { at: { lat: number; lng: number }; icon: ReactNode }) {
  return (
    <MapPin lng={at.lng} lat={at.lat} zIndex={7}>
      <span
        data-testid="linked-point"
        aria-hidden
        className="sticker pointer-events-none grid size-11 place-items-center rounded-full bg-surface text-xl text-ink"
      >
        {icon}
      </span>
    </MapPin>
  );
}

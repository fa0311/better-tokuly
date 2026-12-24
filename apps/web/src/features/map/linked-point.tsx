import { placeEmoji } from "@tokuly/core/places";
import { MapPinned } from "lucide-react";
import type { ReactNode } from "react";
import { useHappenings } from "./happenings-store";
import { MapPin } from "./map-view";
import { useMapUi } from "./ui-store";

/** Where the place, the point or the post is whose sheet is open; the layer draws the newest posts itself. */
export function LinkedPointMarker() {
  const top = useMapUi((state) => state.stack.at(-1));
  const drawn = useHappenings(
    ({ layer }) => top?.kind === "post" && layer.shown.some(({ id }) => id === top.thing.id),
  );
  if (top?.kind === "point") return <Mark at={top.point} icon={<MapPinned className="size-5" />} />;
  if (top?.kind === "post")
    return drawn || !top.point ? null : <Mark at={top.point} icon={top.thing.emoji} />;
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

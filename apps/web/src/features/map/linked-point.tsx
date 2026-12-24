import { placeEmoji } from "@tokuly/core/places";
import { MapPinned } from "lucide-react";
import { type ReactNode, useEffect } from "react";
import { MapPin, useMap } from "./map-view";
import { useMapUi } from "./ui-store";

/** Where the place or the point a link led to is, for as long as it is what the map shows. */
export function LinkedPointMarker() {
  const map = useMap();
  const top = useMapUi((state) => state.stack.at(-1));
  const point = useMapUi((state) => state.point);
  const close = useMapUi((state) => state.close);
  // An open sheet closes on a tap on the map by itself; a bare point has none.
  useEffect(() => {
    if (!point) return;
    map.on("click", close);
    return () => {
      map.off("click", close);
    };
  }, [map, point, close]);
  if (point) return <Mark at={point} icon={<MapPinned className="size-5" />} />;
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

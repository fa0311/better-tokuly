import type { geo } from "@tokuly/api";
import { PlaceRow } from "#/features/places";
import { MapSheet } from "./sheet";
import { useMapUi } from "./ui-store";

/** The place a link led to: which one it is, and the way to its page. */
export function PlaceSheet({ place }: { place: geo.Place }) {
  const { close } = useMapUi();
  return (
    <MapSheet testId="place-sheet" title={place.name} onClose={close}>
      <PlaceRow place={place} />
    </MapSheet>
  );
}

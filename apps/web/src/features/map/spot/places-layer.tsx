import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import type { geo } from "@tokuly/api";
import { labelMeta, placeEmoji, placeQueries } from "@tokuly/core/places";
import { cn } from "#/lib/cn";
import { placeClient } from "../data";
import { MapPin } from "../map-view";
import { useMapValue } from "../pins";
import { useMapUi } from "../ui-store";

/** The places show from the zoom at which a neighbourhood fills the screen: further out they would cover it. */
const PLACES_ZOOM = 12.5;

/** The viewer's own places and お気に入り, small and under every person's pin. A tap opens the place's sheet. */
export function PlacesLayer() {
  const near = useMapValue((map) => map.getZoom() >= PLACES_ZOOM, "zoom");
  // Unread is quiet: they are marks on the ground, and their own pages say what was not read.
  const mine = useQuery({
    ...placeQueries.mine(placeClient),
    enabled: near,
    staleTime: 5 * 60_000,
  });
  // Unread is quiet: as for one's own.
  const favorites = useInfiniteQuery({
    ...placeQueries.favorites(placeClient),
    enabled: near,
    staleTime: 5 * 60_000,
  });
  const opened = useMapUi((state) => {
    const top = state.stack.at(-1);
    return top?.kind === "place" ? top.place.id : null;
  });
  if (!near) return null;
  const places = new Map<string, geo.Place>();
  // The one that is open has its mark.
  for (const place of [
    ...(mine.data?.places ?? []),
    ...(favorites.data?.pages.flatMap((page) => page.places) ?? []),
  ])
    if (place.id !== opened) places.set(place.id, place);
  return [...places.values()].map((place) => <PlacePin key={place.id} place={place} />);
}

function PlacePin({ place }: { place: geo.Place }) {
  const open = useMapUi((state) => state.open);
  if (!place.center) return null;
  return (
    <MapPin lng={place.center.lng} lat={place.center.lat} zIndex={2} anchor="center">
      <button
        type="button"
        data-testid="place-pin"
        data-place-id={place.id}
        aria-label={place.name}
        title={place.name}
        onClick={() => open({ kind: "place", place })}
        className="pressable grid size-11 place-items-center rounded-full"
      >
        <span
          aria-hidden
          className={cn(
            "grid size-8 place-items-center rounded-full border-2 border-ink text-base",
            labelMeta(place.label).tint,
          )}
        >
          {placeEmoji(place)}
        </span>
      </button>
    </MapPin>
  );
}

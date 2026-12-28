import { common, type geo } from "@tokuly/api";
import { type Offers, offers, type Surface } from "@tokuly/core/actions";
import { audienceOf, PLACE_FOR } from "@tokuly/core/audience";
import type { HereKind } from "@tokuly/core/here";
import { type MapPoint, wherePath } from "@tokuly/core/map";
import { mayNamePlace } from "@tokuly/core/places";
import type { ReactNode } from "react";
import { type ActionRuns, useShareEntries, useShareLink, useWayThere } from "#/features/engagement";
import { openHere } from "#/features/here";
import { useFavorPlace } from "#/features/places";
import { openInMaps } from "#/lib/maps";
import { useLocations } from "#/stores/locations";
import { useMe } from "#/stores/session";

/** What a spot's sheet or page draws: the slots, what each does here, and the dialogs they open. */
export interface SpotActions {
  offers: Offers;
  runs: ActionRuns;
  dialogs: ReactNode;
}

/** What can be done at a place (`@tokuly/core/actions`), with the place filled in: for its sheet and its page. */
export function usePlaceActions(
  place: geo.Place,
  center: MapPoint,
  surface: Extract<Surface, "mapCard" | "placePage">,
): SpotActions {
  const { id, name } = place;
  const myId = useMe()?.user?.id;
  const own = useLocations((state) => state.own);
  const wayThere = useWayThere({ placeId: id, name, lat: center.lat, lng: center.lng });
  const share = useShareEntries({ type: common.SubjectType.PLACE, id }, { title: name });
  const favor = useFavorPlace(id);
  const named = mayNamePlace(place, myId);
  const leave = (kind: HereKind) => () =>
    openHere({ kind, spot: { placeId: id, name, lat: center.lat, lng: center.lng, named } });
  return {
    offers: offers(
      "place",
      { id },
      {
        named,
        mine: place.ownerId === myId,
        shared: audienceOf(PLACE_FOR, place.visibility) !== "private",
        favorite: place.favorite,
        own,
      },
      { surface, client: "web" },
    ),
    runs: {
      checkIn: leave("checkIn"),
      drop: leave("drop"),
      note: leave("note"),
      wayThere: wayThere.open,
      directions: () => openInMaps({ location: center }),
      favorite: () => favor.mutate(!place.favorite),
      share: share.actions,
    },
    dialogs: (
      <>
        {wayThere.dialog}
        {share.sheets}
      </>
    ),
  };
}

/** What can be done at a point; `name` is what the area is called, once that is known. */
export function usePointActions(
  point: MapPoint,
  name: string | undefined,
  title: string,
): SpotActions {
  const own = useLocations((state) => state.own);
  const wayThere = useWayThere({ ...point, name: title });
  const leave = (kind: HereKind) => () => openHere({ kind, spot: { ...point, name: title } });
  const share = useShareLink(wherePath({ location: point }) ?? "/map", title);
  return {
    offers: offers("point", { ...point, name }, { own }, { surface: "mapCard", client: "web" }),
    runs: {
      checkIn: leave("checkIn"),
      drop: leave("drop"),
      note: leave("note"),
      wayThere: wayThere.open,
      directions: () => openInMaps({ location: point }),
      share: share.actions,
    },
    dialogs: (
      <>
        {wayThere.dialog}
        {share.sheets}
      </>
    ),
  };
}

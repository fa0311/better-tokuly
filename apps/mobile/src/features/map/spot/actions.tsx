import { common, type geo } from "@tokuly/api";
import { type Offers, offers, type Surface } from "@tokuly/core/actions";
import { audienceOf, PLACE_FOR } from "@tokuly/core/audience";
import { type MapPoint, wherePath } from "@tokuly/core/map";
import type { PlaceStart } from "@tokuly/core/notes";
import { mayNamePlace } from "@tokuly/core/places";
import { type Href, router } from "expo-router";
import { type ReactNode, useState } from "react";
import type { ActionRuns } from "#/features/engagement/action-tiles";
import { useShareLink, useShareSheet } from "#/features/engagement/share-sheet";
import { composeHref, placeParams } from "#/features/notes/compose-href";
import { CheckInSheet } from "#/features/places/check-in-sheet";
import { useFavorPlace } from "#/features/places/data";
import { useMe } from "#/features/session/store";
import { openInMaps } from "#/lib/maps";
import { LeaveDropForm } from "../drops/leave";
import { useLocations } from "../locations-store";
import { useWayThere } from "../way-there";

/** What a spot's sheet or page draws: the slots, what each does here, and the sheets they open. */
export interface SpotActions {
  offers: Offers;
  runs: ActionRuns;
  sheets: ReactNode;
}

/** The composer with this place in the note already. */
const writeNote = (place: PlaceStart) => () => router.push(composeHref(placeParams(place)) as Href);

/** What can be done at a place (`@tokuly/core/actions`), with the place filled in: for its sheet and its page, as the web's. */
export function usePlaceActions(
  place: geo.Place,
  center: MapPoint,
  surface: Extract<Surface, "mapCard" | "placePage">,
): SpotActions {
  const { id, name } = place;
  const myId = useMe()?.user?.id;
  const own = useLocations((state) => state.own);
  const wayThere = useWayThere({ placeId: id, name, lat: center.lat, lng: center.lng });
  const share = useShareSheet({ type: common.SubjectType.PLACE, id }, { title: name });
  const favor = useFavorPlace(id);
  const [dropping, setDropping] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);
  return {
    offers: offers(
      "place",
      { id },
      {
        named: mayNamePlace(place, myId),
        mine: place.ownerId === myId,
        shared: audienceOf(PLACE_FOR, place.visibility) !== "private",
        favorite: place.favorite,
        own,
      },
      { surface, client: "app" },
    ),
    runs: {
      checkIn: () => setCheckingIn(true),
      drop: () => setDropping(true),
      note: writeNote({ placeId: id, name, lat: center.lat, lng: center.lng }),
      wayThere: wayThere.open,
      directions: () => openInMaps({ name, location: center }),
      favorite: () => {
        if (!favor.isPending) favor.mutate(!place.favorite);
      },
      share: share.open,
    },
    sheets: (
      <>
        {wayThere.sheet}
        {share.sheet}
        <CheckInSheet
          visible={checkingIn}
          target={{ placeId: id, name }}
          onClose={() => setCheckingIn(false)}
        />
        <LeaveDropForm
          visible={dropping}
          spot={{ lat: center.lat, lng: center.lng, placeId: id, name }}
          onClose={() => setDropping(false)}
        />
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
  const [dropping, setDropping] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);
  const share = useShareLink(wherePath({ location: point }) ?? "/map", title);
  return {
    offers: offers("point", { ...point, name }, { own }, { surface: "mapCard", client: "app" }),
    runs: {
      checkIn: () => setCheckingIn(true),
      drop: () => setDropping(true),
      note: writeNote({ ...point, name: title }),
      wayThere: wayThere.open,
      directions: () => openInMaps({ name: title, location: point }),
      share: share.open,
    },
    sheets: (
      <>
        {wayThere.sheet}
        {share.sheet}
        <CheckInSheet
          visible={checkingIn}
          target={{ position: { lat: point.lat, lng: point.lng }, name: title }}
          onClose={() => setCheckingIn(false)}
        />
        <LeaveDropForm
          visible={dropping}
          spot={{ ...point, name }}
          onClose={() => setDropping(false)}
        />
      </>
    ),
  };
}

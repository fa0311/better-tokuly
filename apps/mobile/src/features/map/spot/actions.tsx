import { common, type geo } from "@tokuly/api";
import { type Offers, offers } from "@tokuly/core/actions";
import { type MapPoint, wherePath } from "@tokuly/core/map";
import type { PlaceStart } from "@tokuly/core/notes";
import { mayNamePlace, visibilityKey } from "@tokuly/core/places";
import { type Href, router } from "expo-router";
import { type ReactNode, useState } from "react";
import type { ActionRuns } from "#/features/engagement/action-tiles";
import { useShareLink, useShareSheet } from "#/features/engagement/share-sheet";
import { composeHref, placeParams } from "#/features/notes/compose-href";
import { useSavePlace } from "#/features/places/data";
import { useMe } from "#/features/session/store";
import { LeaveDropForm } from "../drops/leave";
import { useLocations } from "../locations-store";
import { useWayThere } from "../way-there";

/** What a sheet of the map draws: the slots, what each does here, and the sheets they open. */
export interface SpotActions {
  offers: Offers;
  runs: ActionRuns;
  sheets: ReactNode;
}

const ON_MAP = { surface: "mapCard", client: "app" } as const;

/** The composer with this place in the note already. */
const writeNote = (place: PlaceStart) => () => router.push(composeHref(placeParams(place)) as Href);

/** What can be done at a place (`@tokuly/core/actions`), with the place filled in; as the web's. */
export function usePlaceActions(place: geo.Place, center: MapPoint): SpotActions {
  const { id, name } = place;
  const myId = useMe()?.user?.id;
  const own = useLocations((state) => state.own);
  const wayThere = useWayThere({ placeId: id, name, lat: center.lat, lng: center.lng });
  const share = useShareSheet({ type: common.SubjectType.PLACE, id }, { title: name });
  const save = useSavePlace(id);
  const [dropping, setDropping] = useState(false);
  return {
    offers: offers(
      "place",
      { id },
      {
        named: mayNamePlace(place, myId),
        mine: place.ownerId === myId,
        shared: visibilityKey(place.visibility) !== "private",
        saved: place.saved,
        own,
      },
      ON_MAP,
    ),
    runs: {
      checkIn: () => router.push(`/places/${id}/check-in`),
      drop: () => setDropping(true),
      note: writeNote({ placeId: id, name, lat: center.lat, lng: center.lng }),
      wayThere: wayThere.open,
      save: () => {
        if (!save.isPending) save.mutate(!place.saved);
      },
      share: share.open,
    },
    sheets: (
      <>
        {wayThere.sheet}
        {share.sheet}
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
  const share = useShareLink(wherePath({ location: point }) ?? "/map", title);
  return {
    offers: offers("point", { ...point, name }, { own }, ON_MAP),
    runs: {
      drop: () => setDropping(true),
      note: writeNote({ ...point, name: title }),
      wayThere: wayThere.open,
      share: share.open,
    },
    sheets: (
      <>
        {wayThere.sheet}
        {share.sheet}
        <LeaveDropForm
          visible={dropping}
          spot={{ ...point, name }}
          onClose={() => setDropping(false)}
        />
      </>
    ),
  };
}

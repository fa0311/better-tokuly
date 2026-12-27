import { common, type geo } from "@tokuly/api";
import { type Offers, offers } from "@tokuly/core/actions";
import { type MapPoint, wherePath } from "@tokuly/core/map";
import { mayNamePlace, visibilityKey } from "@tokuly/core/places";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { onDemand } from "#/components/on-demand";
import { type ActionRuns, useShareEntries, useShareLink, useWayThere } from "#/features/engagement";
import { CheckInDialog, useSavePlace } from "#/features/places";
import { errorMessage } from "#/lib/errors";
import { loadNow } from "#/lib/load-module";
import { useLocations } from "#/stores/locations";
import { useMe } from "#/stores/session";

// Its pictures and stamps come with the first drop left.
const LeaveDropDialog = onDemand(
  () => import("../drops").then((module) => module.LeaveDropDialog),
  "toast",
  "nothing",
);

/** What a sheet of the map draws: the slots, what each does here, and the dialogs they open. */
export interface SpotActions {
  offers: Offers;
  runs: ActionRuns;
  dialogs: ReactNode;
}

const ON_MAP = { surface: "mapCard", client: "web" } as const;

/** The composer with this place in the note already. */
const writeNote = (place: { placeId?: string; name: string } & MapPoint) => () =>
  void loadNow(() => import("#/features/notes"))
    .then(({ openCompose }) => openCompose({ place }))
    .catch((error: unknown) => toast.error(errorMessage(error)));

/** What can be done at a place (`@tokuly/core/actions`), with the place filled in. */
export function usePlaceActions(place: geo.Place, center: MapPoint): SpotActions {
  const { id, name } = place;
  const myId = useMe()?.user?.id;
  const own = useLocations((state) => state.own);
  const wayThere = useWayThere({ placeId: id, name, lat: center.lat, lng: center.lng });
  const share = useShareEntries({ type: common.SubjectType.PLACE, id }, { title: name });
  const save = useSavePlace(id);
  const [checkIn, setCheckIn] = useState(false);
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
      checkIn: () => setCheckIn(true),
      drop: () => setDropping(true),
      note: writeNote({ placeId: id, name, lat: center.lat, lng: center.lng }),
      wayThere: wayThere.open,
      save: () => save.mutate(!place.saved),
      share: share.actions,
    },
    dialogs: (
      <>
        {wayThere.dialog}
        {share.sheets}
        <CheckInDialog open={checkIn} onOpenChange={setCheckIn} target={{ placeId: id, name }} />
        {dropping && (
          <LeaveDropDialog
            spot={{ lat: center.lat, lng: center.lng, placeId: id, name }}
            onClose={() => setDropping(false)}
          />
        )}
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
      share: share.actions,
    },
    dialogs: (
      <>
        {wayThere.dialog}
        {share.sheets}
        {dropping && (
          <LeaveDropDialog spot={{ ...point, name }} onClose={() => setDropping(false)} />
        )}
      </>
    ),
  };
}

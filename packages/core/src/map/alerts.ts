import type { QueryClient } from "@tanstack/query-core";
import { geo } from "@tokuly/api";
import type { ClientSource } from "../query";
import { mapKeys } from "./keys";
import { pinState } from "./model";

/** Arrival alerts ("tell me when A arrives at B"), the same in both apps. */

type Safety = ClientSource<typeof geo.SafetyService>;

export const placeAlertsQuery = (client: Safety) => ({
  queryKey: mapKeys.alerts,
  queryFn: () => client().listPlaceAlerts({}),
  staleTime: 60_000,
});

/** The caller's own places, to watch one of them. */
export const alertPlacesQuery = (client: ClientSource<typeof geo.PlaceService>) => ({
  queryKey: ["geo", "myPlaces"],
  queryFn: async () => (await client().listMyPlaces({})).places,
  staleTime: 60_000,
});

/** Their home, school or work (known to nobody by its address), where one of the two is now, or a place of one's own. */
export type AlertSpot = "home" | "school" | "work" | "theirSpot" | "mySpot" | `place:${string}`;

const LABELS = {
  home: geo.PlaceLabel.HOME,
  work: geo.PlaceLabel.WORK,
  school: geo.PlaceLabel.SCHOOL,
} as const;

/** The words of a labelled place, under `map:place`. */
export const PLACE_LABEL_KEYS: Record<number, keyof typeof LABELS> = {
  [geo.PlaceLabel.HOME]: "home",
  [geo.PlaceLabel.WORK]: "work",
  [geo.PlaceLabel.SCHOOL]: "school",
};

/** Whether the alert goes by the friend's own label, whose address stays theirs. */
export const isLabelled = (spot: AlertSpot): spot is keyof typeof LABELS => spot in LABELS;

/** What an alert about a friend may watch: `theirs` is their pin as the viewer has it, `own` the viewer's position. */
interface Around {
  theirs: geo.FriendLocation | undefined;
  own: { lat: number; lng: number } | null;
}

/** The spots to choose from, named by a key of `map:` or, one's own places, by their name. */
export function alertSpots(
  { theirs, own }: Around,
  places: readonly geo.Place[] | undefined,
  now: number,
): { value: AlertSpot; key?: string; name?: string }[] {
  const seen = theirs?.position && pinState(theirs, now) === "live";
  const words = (value: AlertSpot) => ({ value, key: `safety.where.${value}` });
  return [
    words("home"),
    words("school"),
    words("work"),
    ...(seen ? [words("theirSpot")] : []),
    ...(own ? [words("mySpot")] : []),
    ...(places ?? []).map(({ id, emoji, name }) => ({
      value: `place:${id}` as const,
      name: `${emoji} ${name}`.trim(),
    })),
  ];
}

export interface NewAlert extends Around {
  subjectId: string;
  spot: AlertSpot;
  trigger: "arrive" | "leave";
  recurring: boolean;
  /** What a point is called in the alert: where they are when it has no name, and where I am. */
  names: { thisSpot: string; mySpot: string };
}

/** Sets the alert. Answers whether it waits for the friend to say yes. */
export async function createAlert(
  queryClient: QueryClient,
  client: Safety,
  { subjectId, spot, trigger, recurring, theirs, own, names }: NewAlert,
): Promise<{ pending: boolean }> {
  const where = () => {
    if (isLabelled(spot))
      return { where: { case: "subjectPlaceLabel" as const, value: LABELS[spot] } };
    if (spot === "theirSpot" && theirs?.position)
      return {
        where: { case: "center" as const, value: theirs.position },
        placeName: theirs.placeName || theirs.locality || names.thisSpot,
      };
    if (spot === "mySpot" && own)
      return {
        where: { case: "center" as const, value: { lat: own.lat, lng: own.lng } },
        placeName: names.mySpot,
      };
    return { where: { case: "placeId" as const, value: spot.replace(/^place:/, "") } };
  };
  const { alert } = await client().createPlaceAlert({
    subjectUserId: subjectId,
    trigger: trigger === "arrive" ? geo.AlertTrigger.ARRIVE : geo.AlertTrigger.LEAVE,
    recurring,
    ...where(),
  });
  alertsChanged(queryClient);
  return { pending: alert?.status === geo.AlertStatus.PENDING_APPROVAL };
}

export function alertsChanged(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: mapKeys.alerts });
}

const STATUS: Record<number, string> = {
  [geo.AlertStatus.PENDING_APPROVAL]: "pending",
  [geo.AlertStatus.ACTIVE]: "active",
  [geo.AlertStatus.DECLINED]: "declined",
  [geo.AlertStatus.FIRED]: "fired",
  [geo.AlertStatus.EXPIRED]: "expired",
};

/**
 * An alert as its row says it, `mine` when the viewer set it: who the other
 * one is, the sentence about them (a key of `map:`, with `name` and `place`),
 * its state, and whether it waits for the viewer's yes.
 */
export function alertRow(alert: geo.PlaceAlert, mine: boolean) {
  const leaving = alert.trigger === geo.AlertTrigger.LEAVE;
  return {
    other: mine ? alert.subject : alert.owner,
    sentence: `safety.${mine ? "mine" : "aboutMe"}${leaving ? "Leave" : "Arrive"}`,
    status: STATUS[alert.status] ?? "active",
    asksMe: !mine && alert.status === geo.AlertStatus.PENDING_APPROVAL,
  };
}

/** How many alerts about the viewer wait for their yes. */
export const alertsAskingMe = (alerts: geo.ListPlaceAlertsResponse | undefined): number =>
  alerts?.aboutMe.filter((alert) => alertRow(alert, false).asksMe).length ?? 0;

/** The place an alert watches: a key of `map:`, or its name. */
export function alertPlace(alert: geo.PlaceAlert): { key: string } | { name: string } {
  const label = PLACE_LABEL_KEYS[alert.subjectPlaceLabel];
  if (label) return { key: `place.${label}` };
  return alert.placeName ? { name: alert.placeName } : { key: "safety.thisSpot" };
}

import type { QueryClient } from "@tanstack/query-core";
import { geo } from "@tokuly/api";
import type { FoundPlace } from "../places/finder";
import type { ClientSource } from "../query";
import { localized } from "../quest/text";
import { mapKeys } from "./keys";
import { pinState } from "./model";

/** Arrival alerts ("tell me when A arrives at B"), the same in both apps. */

type Safety = ClientSource<typeof geo.SafetyService>;

export const placeAlertsQuery = (client: Safety) => ({
  queryKey: mapKeys.alerts,
  queryFn: () => client().listPlaceAlerts({}),
  staleTime: 60_000,
});

/** Their home, school or work (known to nobody by its address), where one of the two is now, or a place that was looked for. */
export type AlertSpot = "home" | "school" | "work" | "theirSpot" | "mySpot" | "found";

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

/** As long as the server lets the name of the spot be. */
const NAME_MAX = 60;

/** Whether the alert goes by the friend's own label, whose address stays theirs. */
export const isLabelled = (spot: AlertSpot): spot is keyof typeof LABELS => spot in LABELS;

/** What an alert about a friend may watch: `theirs` is their pin as the viewer has it, `own` the viewer's position. */
interface Around {
  theirs: geo.FriendLocation | undefined;
  own: { lat: number; lng: number } | null;
}

/** The spots to choose from, named by a key of `map:` or, the place that was `found`, by its name. */
export function alertSpots(
  { theirs, own }: Around,
  found: Pick<FoundPlace, "emoji" | "name"> | undefined,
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
    ...(found ? [{ value: "found" as const, name: `${found.emoji} ${found.name}` }] : []),
  ];
}

export interface NewAlert extends Around {
  subjectId: string;
  spot: AlertSpot;
  /** The place that was looked for, for the spot `found`. */
  found?: Pick<FoundPlace, "mine" | "placeId" | "name" | "location">;
  trigger: "arrive" | "leave";
  recurring: boolean;
  /** What a point is called in the alert: where they are when it has no name, and where I am. */
  names: { thisSpot: string; mySpot: string };
  /** The app's language, for the area they are in. */
  language: string;
}

/** Sets the alert. Answers whether it waits for the friend to say yes. */
export async function createAlert(
  queryClient: QueryClient,
  client: Safety,
  { subjectId, spot, found, trigger, recurring, theirs, own, names, language }: NewAlert,
): Promise<{ pending: boolean }> {
  const where = () => {
    if (isLabelled(spot))
      return { where: { case: "subjectPlaceLabel" as const, value: LABELS[spot] } };
    if (spot === "theirSpot" && theirs?.position)
      return {
        where: { case: "center" as const, value: theirs.position },
        placeName: theirs.placeName || localized(theirs.locality, language) || names.thisSpot,
      };
    if (spot === "mySpot" && own)
      return {
        where: { case: "center" as const, value: { lat: own.lat, lng: own.lng } },
        placeName: names.mySpot,
      };
    if (!found) return {};
    // The friend reads where it is: by its ID only one's own, any other place as a point with a name.
    if (found.mine) return { where: { case: "placeId" as const, value: found.placeId } };
    return {
      where: { case: "center" as const, value: found.location },
      placeName: found.name.slice(0, NAME_MAX),
    };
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

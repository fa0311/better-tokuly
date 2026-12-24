import type { common, moments, notes } from "@tokuly/api";
import { type Slot, slotOf } from "./offers";
import { type Client, SUBJECT_ACTIONS, type SubjectKind, type Subjects } from "./subjects";
import type { ActionId } from "./vocabulary";

/**
 * What a person has just been told leads on: the one next step of a finished action and of a
 * notification, an action of the thing it is about (`docs/develop/ui.md`, "Navigation").
 */

export interface Step {
  subject: SubjectKind;
  action: ActionId;
  /** Only for a person who takes it, by the server's answer (`Things.reach`). */
  reach?: "messages" | "calls";
}

/** What a step is taken with. */
export interface Things extends Partial<Subjects> {
  /** What the friend takes from the viewer (`Friend.reach`); without it nothing that needs it is a step. */
  reach?: Pick<common.PersonReach, "messages" | "calls">;
}

/**
 * A note just posted. The answer does not say whether the map has it (`SubjectEngagement.where_id`
 * does, on its page), so what it leads to there is the place it was tagged with.
 */
export const noteThings = ({ id, place }: notes.Note): Things => ({
  post: { kind: "note", id, placeId: place?.placeId },
  point: place?.location,
});

/** A moment just posted: with a `where`, the map has it. */
export const momentThings = ({ id, where }: moments.Moment): Things => ({
  post: { kind: "moment", id, onMap: Boolean(where), placeId: where?.placeId },
});

/** A vlog just posted, as a moment. */
export const vlogThings = ({ id, where }: moments.Vlog): Things => ({
  post: { kind: "vlog", id, onMap: Boolean(where), placeId: where?.placeId },
});

/** The first of these that can be taken is the step; those after it are for a thing that lacks what it needs. */
export type Steps = readonly Step[];

/** On the map, itself or the place it was tagged with, and else its page. */
const SEE_POST: Steps = [
  { subject: "post", action: "showOnMap" },
  { subject: "point", action: "showOnMap" },
  { subject: "post", action: "open" },
];
const SEE_FRIEND: Steps = [{ subject: "friend", action: "showOnMap" }];
/** A check-in at a place, or at a spot nobody named. */
const SEE_CHECK_IN: Steps = [{ subject: "place", action: "showOnMap" }, ...SEE_FRIEND];

/** A post where the viewer's map has it, for a menu that offers it. */
export const ON_MAP: Steps = [{ subject: "post", action: "showOnMap" }];

/** How long a message with a step stays: read, then tapped; twice a plain one. */
export const STEP_SHOWN_MS = 8000;

/** After something the viewer did. */
export const AFTER = {
  notePosted: SEE_POST,
  storyPosted: [{ subject: "post", action: "open" }],
  shortPosted: [{ subject: "post", action: "open" }],
  momentPosted: SEE_POST,
  vlogPosted: SEE_POST,
  checkedIn: [
    { subject: "place", action: "showOnMap" },
    { subject: "point", action: "showOnMap" },
  ],
  /** The first message, and the map for one who takes none. */
  friendAccepted: [{ subject: "friend", action: "message", reach: "messages" }, ...SEE_FRIEND],
  planMade: [
    { subject: "plan", action: "wayThere" },
    { subject: "plan", action: "share" },
  ],
  eventMade: [{ subject: "event", action: "share" }],
  hangoutMade: [{ subject: "hangout", action: "invite" }],
  /** The stream as a post: whoever hears of it comes. */
  wentLive: [{ subject: "post", action: "share" }],
  /** The recording as a post (`Stream.archive_video_id`), where there is one. */
  liveEnded: [{ subject: "post", action: "open" }],
} as const satisfies Record<string, Steps>;

/** What a notification of each kind opens, by the kinds the server sends. */
export const ABOUT = {
  "geo.place_alert": SEE_FRIEND,
  "geo.trip_started": SEE_FRIEND,
  "geo.trip_arrived": SEE_FRIEND,
  "geo.checkin": SEE_CHECK_IN,
  "geo.checkin_tagged": SEE_CHECK_IN,
  "geo.gathering": [{ subject: "gathering", action: "showOnMap" }],
  /** The person in need: the friend with their `sosId`. */
  "geo.sos": SEE_FRIEND,
  "geo.sos_resolved": SEE_FRIEND,
  "social.buzz": SEE_FRIEND,
  "social.knock": SEE_FRIEND,
  "social.map_reaction": SEE_FRIEND,
  "social.bump": SEE_FRIEND,
  "social.friends_bumped": SEE_FRIEND,
  "notes.story_reaction": [{ subject: "post", action: "open" }],
} as const satisfies Record<string, Steps>;

/**
 * The next step with the things at hand filled in, or `undefined` when none of them can be taken
 * (a recording that does not exist, a target this app does not have yet).
 */
export function nextStep(steps: Steps, things: Things, client: Client): Slot | undefined {
  for (const { subject, action, reach } of steps) {
    if (reach && !things.reach?.[reach]) continue;
    const slot = slotIn(subject, things[subject], action, client);
    if (slot) return slot;
  }
  return undefined;
}

function slotIn<K extends SubjectKind>(
  kind: K,
  subject: Subjects[K] | undefined,
  id: ActionId,
  client: Client,
): Slot | undefined {
  const action = SUBJECT_ACTIONS[kind].find((candidate) => candidate.id === id);
  return subject && action ? slotOf(action, subject, client) : undefined;
}

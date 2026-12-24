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
}

/** The first of these that can be taken is the step; those after it are for a thing that lacks what it needs. */
export type Steps = readonly Step[];

const SEE_POST: Steps = [
  { subject: "post", action: "showOnMap" },
  { subject: "post", action: "open" },
];
const SEE_FRIEND: Steps = [{ subject: "friend", action: "showOnMap" }];
/** A check-in at a place, or at a spot nobody named. */
const SEE_CHECK_IN: Steps = [{ subject: "place", action: "showOnMap" }, ...SEE_FRIEND];

/** A post where the viewer's map has it, for a menu that offers it. */
export const ON_MAP: Steps = [{ subject: "post", action: "showOnMap" }];

/** After something the viewer did. */
export const AFTER = {
  notePosted: SEE_POST,
  storyPosted: [{ subject: "post", action: "open" }],
  momentPosted: SEE_POST,
  checkedIn: [
    { subject: "place", action: "showOnMap" },
    { subject: "point", action: "showOnMap" },
  ],
  friendAccepted: SEE_FRIEND,
  planMade: [
    { subject: "plan", action: "wayThere" },
    { subject: "plan", action: "share" },
  ],
  eventMade: [{ subject: "event", action: "share" }],
  hangoutMade: [{ subject: "hangout", action: "invite" }],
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
export function nextStep(
  steps: Steps,
  things: Partial<Subjects>,
  client: Client,
): Slot | undefined {
  for (const { subject, action } of steps) {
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

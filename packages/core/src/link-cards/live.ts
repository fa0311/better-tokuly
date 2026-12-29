import {
  common,
  type community,
  type live,
  type plans,
  type school,
  type spaces,
  type video,
} from "@tokuly/api";
import type { LinkCard } from "./targets";

/**
 * How a card on screen keeps up with the state of its thing (a stream that
 * goes on air, a room that closes): the server says the state when the card is
 * read, and what tells of a change makes the card be read again: also one that
 * has no state yet (a hangout nobody is in, a plan without a date). Kinds without
 * such an event (a community's event starts by the clock) are right the next
 * time they are read.
 */

/** The topics that tell of a change to one thing, for whoever may see it. */
const TOPICS: Partial<Record<common.SubjectType, string>> = {
  [common.SubjectType.LIVE_STREAM]: "live",
  [common.SubjectType.SPACE]: "space",
  [common.SubjectType.STUDY_ROOM]: "study",
};

/**
 * The topic a card follows while its thing is still to come or on: nothing
 * for what is over, has no state or is announced to its people directly.
 */
export function linkCardTopic(card: LinkCard | undefined): string | undefined {
  if (card?.status !== "available" || !card.subject.id) return undefined;
  if (card.state !== "upcoming" && card.state !== "onAir") return undefined;
  // A hangout is a space by its kind; what goes on in it is told to its members one by one.
  if (card.path.startsWith("/spaces/hangouts/")) return undefined;
  const name = TOPICS[card.subject.type];
  return name && `${name}:${card.subject.id}`;
}

/** The frames that tell of a changed state, of all a connection brings. */
type Told =
  | { case: "live"; value: live.LiveEvent }
  | { case: "spaces"; value: spaces.SpacesEvent }
  | { case: "plans"; value: plans.PlansEvent }
  | { case: "community"; value: community.CommunityEvent }
  | { case: "school"; value: school.SchoolEvent }
  | { case: "video"; value: video.VideoEvent }
  | { case?: undefined };

/** The ID of the thing whose state a pushed frame (`frame.body`) may have changed. */
export function changedLinkTarget(frame: { case?: string }): string | undefined {
  const body = frame as Told;
  switch (body.case) {
    case "live":
      return body.value.event.case === "streamUpdated" ? body.value.event.value.id : undefined;
    case "spaces":
      switch (body.value.event.case) {
        case "spaceUpdated":
          return body.value.event.value.space?.id;
        case "groupRoomUpdated":
          return body.value.event.value.room?.groupId;
        case "groupRoomPresence":
          return body.value.event.value.groupId;
        default:
          return undefined;
      }
    case "plans":
      if (body.value.event.case === "pollChanged") return body.value.event.value.pollId;
      return body.value.event.case === "planChanged" ? body.value.event.value.planId : undefined;
    case "community":
      return body.value.event.case === "communityPlanChanged"
        ? body.value.event.value.planId
        : undefined;
    case "school":
      return body.value.event.case === "roomClosed" ? body.value.event.value.roomId : undefined;
    case "video":
      return body.value.event.case === "partyEnded" ? body.value.event.value.partyId : undefined;
    default:
      return undefined;
  }
}

/** The words of a card's state in the `engagement` strings: a stream is "on air", the rest is "happening". */
export function linkStateKey(card: Extract<LinkCard, { status: "available" }>) {
  if (!card.state) return undefined;
  if (card.state === "onAir" && card.kind === "live") return "link.state.streaming" as const;
  return `link.state.${card.state}` as const;
}

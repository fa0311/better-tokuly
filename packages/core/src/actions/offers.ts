import { type chat, type common, type geo, identity } from "@tokuly/api";
import { joinedParticipants } from "../chat/model";
import {
  type Action,
  type Client,
  type Reason,
  type Said,
  SUBJECT_ACTIONS,
  type SubjectKind,
  type Subjects,
  type Told,
  type Waits,
} from "./subjects";
import { ACTIONS, type ActionIconName, type ActionId } from "./vocabulary";

/** Where actions stand. */
export type Surface =
  /** The card or sheet of one thing over the live map. */
  | "mapCard"
  | "profile"
  | "chatHeader"
  /** The thing's own page. */
  | "page"
  /** A place's own page: the tiles of its sheet on the map, under a map that leads there. */
  | "placePage"
  /** The row under or beside a post, in a feed, a viewer and the map's panel. */
  | "postRow"
  /** One line of a list. */
  | "row"
  /** Beside a person named inside something else: a member, a streak, who is free. */
  | "aside"
  /** What a conversation's 「＋」 has besides things to send. */
  | "chatAdd"
  /** A call that is over, in the history and in its conversation: the way to call again. */
  | "callAgain"
  /** Over one photo or video that fills the screen. */
  | "viewer"
  /** The sheet of the create button: a list, so all of them. */
  | "createSheet";

interface SurfaceRule {
  /** How many stand in front; the rest are behind "more". */
  front: number;
  /** All there is room for; everything, when missing. */
  only?: readonly ActionId[];
  /** What the surface has a control of its own for: they come back as `own`, not as buttons. */
  own?: readonly ActionId[];
  /** What would lead to where the person already is. */
  here?: readonly ActionId[];
  /** The surface has a "more" in any case, for things of its own: what is only ever in it. */
  menu?: readonly ActionId[];
}

/** Sharing, hiding from them and reporting them are for the menu, where there is one anyway. */
const IN_MENU: readonly ActionId[] = ["profile", "share", "ghost", "report"];

export const SURFACES: Readonly<Record<Surface, SurfaceRule>> = {
  // Two rows of four with "more"; a bar to throw things and the ghost switch stand below.
  mapCard: {
    front: 7,
    own: ["react", "bump", "buzz", "knock", "ghost", "happened"],
    here: ["showOnMap"],
  },
  profile: { front: 3, here: ["profile"], menu: IN_MENU },
  chatHeader: { front: 2, here: ["message"], menu: IN_MENU },
  // One row of tiles; joining, answering and reacting are the page's own controls (`RelationButton`, the RSVP), and
  // what a group starts stands with its rooms.
  page: {
    front: 3,
    own: ["join", "joinCommunity", "react", "party", "studyRoom"],
    here: ["open", "message"],
  },
  placePage: { front: 7, own: ["happened", "showOnMap"] },
  postRow: { front: 4 },
  row: { front: 1, menu: IN_MENU },
  aside: { front: 1, only: ["message"] },
  chatAdd: { front: 1, only: ["plan"] },
  callAgain: { front: 1, only: ["call"] },
  viewer: { front: 2 },
  createSheet: { front: Number.POSITIVE_INFINITY },
};

/** One action as it is drawn. A dimmed one keeps its place and says why when it is pressed. */
export interface Slot {
  id: ActionId;
  /** i18next key, with its namespace. */
  label: string;
  icon: ActionIconName;
  /** Where it leads; without one, the app's own function for `id`. */
  path?: string;
  /** Why it is refused right now. */
  dimmed?: Reason;
  /** It is done already, and another press takes it back (a saved place); unset for one that is no switch. */
  on?: boolean;
}

export interface Offers {
  front: Slot[];
  /** Behind "more"; empty when everything stands in front. */
  more: Slot[];
  /** The ones the surface draws with controls of its own (`SURFACES`). */
  own: Slot[];
}

/** The slot of an action whose target exists for this subject in this app. */
export function slotOf<K extends SubjectKind>(
  action: Action<K>,
  subject: Subjects[K],
  client: Client,
): Slot | undefined {
  const waits: Waits | undefined =
    typeof action.waits === "function" ? action.waits(subject) : action.waits;
  if (waits?.[client] || action.fits?.(subject) === false) return undefined;
  const path = action.path?.(subject);
  if (action.path && !path) return undefined;
  return { id: action.id, ...ACTIONS[action.id], ...(path ? { path } : {}) };
}

/**
 * What is offered on `surface` for this subject: its actions in their one order (`last` ones after the others), without those
 * this viewer never has here. Which slots there are depends only on what lasts, so none comes or
 * goes while the thing is on screen; what passes only dims its slot.
 *
 * A surface with room for one more than its front shows the last instead of a "more" that would
 * hold it alone, unless its "more" is there anyway (`menu`).
 */
export function offers<K extends SubjectKind>(
  kind: K,
  subject: Subjects[K],
  said: Said[K],
  { surface, client }: { surface: Surface; client: Client },
): Offers {
  const { front, only, own = [], here = [], menu } = SURFACES[surface];
  const actions: readonly Action<K>[] = SUBJECT_ACTIONS[kind];
  const slots = [
    ...actions.filter((action) => !action.last?.(said)),
    ...actions.filter((action) => action.last?.(said)),
  ].flatMap((action): Slot[] => {
    if (here.includes(action.id) || only?.includes(action.id) === false) return [];
    const slot = slotOf(action, subject, client);
    const answer = action.allowed?.(said, subject) ?? true;
    if (!slot || answer === "never") return [];
    return [
      {
        ...slot,
        label: action.called?.(said) ?? slot.label,
        ...(answer !== true && { dimmed: answer }),
        ...(action.on && { on: action.on(said) }),
      },
    ];
  });
  const buttons = slots.filter((slot) => !own.includes(slot.id));
  const inMenu = menu && buttons.findIndex((slot) => menu.includes(slot.id));
  const shown =
    inMenu === undefined
      ? buttons.length <= front + 1
        ? buttons.length
        : front
      : Math.min(front, inMenu < 0 ? buttons.length : inMenu);
  return {
    front: buttons.slice(0, shown),
    more: buttons.slice(shown),
    own: slots.filter((slot) => own.includes(slot.id)),
  };
}

/**
 * Writing to a person who is named inside something else (`aside`), by their `reach` alone, which
 * the answer that names them carries. Nothing when they cannot be written to, or it does not say.
 */
export function messageTo(
  person: Pick<common.UserSummary, "id" | "handle"> | undefined,
  reach: Said["friend"]["reach"],
  client: Client,
): Slot | undefined {
  if (!person) return undefined;
  const said = known({ relationship: identity.Relationship.UNSPECIFIED, reach });
  return offers("friend", person, said, { surface: "aside", client }).front[0];
}

/** A person of whom no more than this is known. */
const known = (told: Pick<Said["friend"], "relationship" | "reach">): Said["friend"] => ({
  ...told,
  location: undefined,
  own: null,
  ghost: undefined,
  reel: "unknown",
  now: 0,
});

/**
 * What a conversation's 「＋」 offers to make with the people in it (`chatAdd`): a plan with the
 * friend one talks to, or with a group.
 */
export function chatAdds(
  talk:
    | { friend: Pick<common.UserSummary, "id" | "handle"> }
    | { conversationId: string; open: boolean },
  client: Client,
): Slot[] {
  const where = { surface: "chatAdd", client } as const;
  if ("friend" in talk) {
    const said = known({ relationship: identity.Relationship.FRIENDS, reach: undefined });
    return offers("friend", talk.friend, said, where).front;
  }
  const { conversationId, open } = talk;
  return offers(
    "group",
    { conversationId },
    { open, calls: "unknown", full: false, adds: true, rooms: false },
    where,
  ).front;
}

/**
 * Calling again where a call is over (`callAgain`). `calls`: whether the viewer may start one there,
 * by the server's answer (`Call.can_call_again`; inside the conversation, what its own call button
 * goes by, `unknown` while the server has not said whether it has calls).
 */
export function callAgain(conversationId: string, calls: Told, client: Client): Slot | undefined {
  const said: Said["group"] = { open: true, calls, full: false, adds: true, rooms: false };
  return offers("group", { conversationId }, said, { surface: "callAgain", client }).front[0];
}

/** What can be done with friends in one spot, on the sheet the map opens for them. */
export function gatheringOffers(
  gathering: geo.Gathering,
  viewerId: string | undefined,
  own: Said["gathering"]["own"],
  client: Client,
): Offers {
  const { id, center, members, placeName, atPrivatePlace } = gathering;
  const memberIds = members.flatMap(({ user }) => (user ? [user.id] : []));
  return offers(
    "gathering",
    {
      id,
      memberIds: memberIds.filter((memberId) => memberId !== viewerId),
      at:
        center && !atPrivatePlace
          ? { lat: center.lat, lng: center.lng, name: placeName || undefined }
          : undefined,
    },
    { own, among: viewerId !== undefined && memberIds.includes(viewerId) },
    { surface: "mapCard", client },
  );
}

/** The way from a room of spaces or a call to the friends in it. `onMap`: the viewer's map shows one of them. */
export const roomOnMap = (room: Subjects["room"], onMap: boolean, client: Client): Slot[] =>
  offers("room", room, { onMap }, { surface: "page", client }).front;

/**
 * A call as a room, and who is in it beside the viewer. `direct`: it is between two and in no list of rooms, and the
 * other one is who it is about from the first ring.
 */
export function roomOfCall(
  call: chat.Call | undefined,
  direct: boolean,
  viewerId: string | undefined,
): { room: Subjects["room"]; people: string[] } {
  const there = direct
    ? (call?.participants ?? []).flatMap(({ user }) => user ?? [])
    : call
      ? joinedParticipants(call)
      : [];
  const people = there.map(({ id }) => id).filter((id) => id !== viewerId);
  return { room: { id: call?.id ?? "", friendId: direct ? people[0] : undefined }, people };
}

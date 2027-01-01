import { type common, community, geo, identity, type moments, plans, toMillis } from "@tokuly/api";
import { shareSurfaces } from "../engagement";
import {
  BUMP_RADIUS_M,
  BUZZ_RADIUS_M,
  distanceTo,
  ghostRuleFor,
  type PostKind,
  planOnMapPath,
  postOnMapPath,
  roomOnMapPath,
  seeEachOther,
} from "../map";
import { deletable } from "./deleting";
import type { ActionId } from "./vocabulary";

/**
 * What a person can do with what is in front of them, per kind of thing: the actions in their one
 * order, where each leads with the thing filled in, and what of the server's answers decides
 * whether this viewer has it (`docs/develop/ui.md`, "Navigation"). `offers` reads this for a
 * surface; nothing else decides what a button row holds.
 */

export interface Point {
  lat: number;
  lng: number;
}

export type { PostKind };

/** What the create sheet fills in: what the person is looking at. At most one of these. */
export interface MeNow {
  /** What the map looks at (`hereOnMap`), or a place open on it. */
  here?: Point & { name?: string; placeId?: string };
  friend?: { id: string; handle: string };
  /** A group chat, by its conversation. */
  group?: string;
  /** A community, by its handle. */
  community?: string;
}

/** Where a plan is: a point, or only what somebody called it. */
interface Whereabouts {
  at?: Point;
  called?: string;
}

/** What identifies each subject: enough to lead somewhere with it filled in. */
export interface Subjects {
  /** A person: a friend, or a stranger on their profile (`said.relationship`). */
  friend: { id: string; handle: string /** Their running SOS. */; sosId?: string };
  place: { id: string };
  /** A point on the map nobody named. */
  point: Point & { name?: string };
  /** The viewer, now: the create sheet, with what the page it was opened on is about. */
  me: MeNow;
  /** What a person who has little yet can find or set up; the way out of an empty page (`EMPTY`). */
  start: Record<never, never>;
  post: {
    kind: PostKind;
    id: string;
    /** Whether the viewer's map shows it, as the server says (`SubjectEngagement.where_id`, `Moment.where`). */
    onMap?: boolean;
    /** `PlaceTag.place_id`. */
    placeId?: string;
    /** Whose page the author's name opens: a person's or a channel's. */
    author?: { handle: string; channel?: boolean };
  };
  plan: { id: string } & Whereabouts;
  /** By its handle. */
  community: { handle: string };
  /** A conversation as itself: a group chat, or the one a call was in. */
  group: { conversationId: string };
  /** Friends in one spot (`gatheringOffers`). */
  gathering: {
    id: string;
    /** Everyone the viewer sees there but themselves. */
    memberIds: readonly string[];
    /**
     * The middle of them, which a plan and a trip tell others: unset at somebody's home, work or
     * school (`Gathering.at_private_place`).
     */
    at?: Point & { name?: string };
  };
  /**
   * A room of spaces or a call, by its ID in `ListTogether`. A call of two is in no list: `friendId` is
   * the other one.
   */
  room: { id: string; friendId?: string };
  /** The viewer's own pin. */
  ownPin: Record<never, never>;
  /** One photo or video shown full screen; `file` is `mediaFile` of `../media`, unset while there is none. */
  media: { file: string | undefined };
}

export type SubjectKind = keyof Subjects;

/** What the server says about something it may decide: `unknown` while no response carries it. */
export type Told = boolean | "unknown";

/** The server's answers each subject's actions are decided by. */
export interface Said {
  friend: {
    /**
     * `identity.Profile.relationship`; an entry of `FriendService/ListFriends` is `FRIENDS`. `unknown`
     * while that list has not been read: what only friends have keeps its place, and says so.
     */
    relationship: identity.Relationship | "unknown";
    /**
     * What this person takes from the viewer: `Friend.reach`, `Profile.reach`,
     * `UserSearchResult.reach` or, in a direct conversation, `ViewerState.reach`. It is what
     * `OpenDirect` and `StartCall` answer. A `false` says that the person does not take it now; a
     * block is never named. Without one, nothing is offered.
     */
    reach:
      | (Pick<common.PersonReach, "messages"> & {
          /** `unknown`: this server has not said whether it has calls (`GetCapabilities`). */
          calls: Told;
        })
      | undefined;
    /** `LocationService/ListFriendLocations`, kept current by `geo` frames. */
    location: geo.FriendLocation | undefined;
    /** This device's position, which the server must know too. */
    own: Point | null;
    /** `LocationService/GetGhostSettings`. */
    ghost: geo.GetGhostSettingsResponse | undefined;
    /** `MapStoryService/GetMapStoryTray` has an entry of theirs. */
    reel: Told;
    /** `Friend.favorite`: the viewer starred them, as `FriendService/ListBestFriends` says. */
    starred?: boolean;
    now: number;
  };
  /** `PlaceService/GetPlace` answered, so the viewer may see it. */
  place: {
    /** `mayNamePlace` of `../places`: whether it may be written where others read it (a plan, a note). */
    named?: boolean;
    /** The viewer's own: it is among their places as it is. */
    mine?: boolean;
    /** Whether anybody else may see it: a link to a private place opens for nobody. */
    shared?: boolean;
    /** `Place.favorite` */
    favorite?: boolean;
    own?: OwnPosition;
  };
  point: { own?: OwnPosition };
  /** Read when the sheet opens; until it is known nothing is refused. */
  me: {
    /** `MomentsService/GetToday`. */
    today?: Pick<moments.GetTodayResponse, "day" | "posted">;
  };
  start: Record<never, never>;
  post: {
    /** `Moment.mine`; for the rest the author is the viewer. */
    mine: boolean;
    /** `comments_enabled` of a short, a video and an `Engagement`. */
    comments: Told;
    /** `SubjectEngagement.bookmarked` */
    saved?: boolean;
    /** The ID of its `Where`: what `WhereService` takes off the map. */
    whereId?: string;
    /** `Moment.locked`: the viewer has not posted theirs yet. */
    locked?: moments.Moment["locked"];
    /** What its author takes from the viewer: an answer to a story or a moment is a message to them. */
    reach?: Said["friend"]["reach"];
  };
  /** `PlanService/GetPlan`. */
  plan: Pick<plans.Plan, "myRole" | "myRsvp" | "status" | "over"> & {
    /** The community whose plan it is (`CommunityService/GetCommunity`); not there among friends. */
    community?: {
      viewer: CommunityViewer | undefined;
      visibility: community.CommunityVisibility;
      now: number;
    };
  };
  /** `CommunityService/GetCommunity`. */
  community: {
    viewer: CommunityViewer | undefined;
    visibility: community.CommunityVisibility;
    /** Whether a channel takes the viewer's post (`Channel.can_post`). */
    posts: Told;
    now: number;
  };
  /** `ConversationService/GetConversation`, and what `GetCapabilities` says of this server. */
  group: {
    /** The viewer is in it and may write there. */
    open: boolean;
    /** `Capabilities.calls_enabled`. */
    calls: Told;
    /** Whether it holds as many people as a group can (`Capabilities.max_group_members`). */
    full: boolean;
    /** The viewer may bring friends in by name (`canAdd`). */
    adds: boolean;
    /** It has rooms of its own (`hasRooms`). */
    rooms: boolean;
  };
  gathering: {
    own?: OwnPosition;
    /** The viewer is one of them. */
    among: boolean;
  };
  room: {
    /** The viewer's map shows somebody who is in it. */
    onMap: boolean;
  };
  ownPin: Record<never, never>;
  media: {
    /** What it was posted in. */
    from: "message" | "note" | "story" | "moment";
    /** The viewer posted it. */
    mine: boolean;
  };
}

/** This device's position as the server has it: `null` while it is not shared, unset where nobody looked. */
type OwnPosition = Point | null;

type CommunityViewer = Pick<
  community.CommunityViewer,
  "status" | "role" | "permissions" | "timeoutUntil"
>;

/** Why an action is refused for now: an i18next key, and the distance it speaks of. */
export interface Reason {
  key: string;
  distanceMeters?: number;
}

/** Yes; never for this subject; or not right now, and why. */
export type Answer = true | "never" | Reason;

/** Where an action's target exists: the two apps, which do not grow at the same pace. */
export type Client = "web" | "app";

export interface Action<K extends SubjectKind> {
  id: ActionId;
  /**
   * The web's path, the subject filled in (the app maps it to its own screen, as every path);
   * `undefined` when the subject lacks what it needs, and the action is then left out. Without a
   * `path` the action is no navigation, or opens over the page: the app's own function for `id`.
   */
  path?(subject: Subjects[K]): string | undefined;
  /** Whether this very subject has it at all (its kind, a position it may lack); every one, when missing. */
  fits?(subject: Subjects[K]): boolean;
  /** Whether this viewer has it, by what the server said; always, when missing. */
  allowed?(said: Said[K], subject: Subjects[K]): Answer;
  /** Whether it is done already, for one that is switched on and off by the same press. */
  on?(said: Said[K]): boolean;
  /** Its name for what this viewer has done with it already, where its own would ask for that again. */
  called?(said: Said[K]): string | undefined;
  /** Whether it stands after all the others for this viewer: still there, and not what comes to mind first. */
  last?(said: Said[K]): boolean;
  /** The issue that builds the target, for an app that lacks it: until then it is left out there. */
  waits?: Waits | ((subject: Subjects[K]) => Waits);
}

export type Waits = Partial<Record<Client, number>>;

const seg = encodeURIComponent;
const when = (condition: boolean): Answer => (condition ? true : "never");

/** An address with its query; what is missing is left out. */
function address(path: string, query: Record<string, string | undefined>): string {
  const search = Object.entries(query)
    .flatMap(([key, value]) => (value ? [`${key}=${seg(value)}`] : []))
    .join("&");
  return search ? `${path}?${search}` : path;
}

const latLng = (at: Point | undefined) => at && `${at.lat},${at.lng}`;

// ── A friend ─────────────────────────────────────────────────────────────────────────────────

type FriendSaid = Said["friend"];

// The API's enums are read as `identity.X.Y` here, never taken apart at the top of the module: that
// keeps every message of the package in the web's first load.

const friendsOnly = ({ relationship }: FriendSaid): Answer =>
  relationship === "unknown"
    ? { key: "friends:unread" }
    : when(relationship === identity.Relationship.FRIENDS);

/** What only friends have, and even they not always: `now` says why not at the moment. */
const amongFriends =
  (now: (said: FriendSaid, subject: Subjects["friend"]) => Answer) =>
  (said: FriendSaid, subject: Subjects["friend"]): Answer => {
    const friends = friendsOnly(said);
    return friends === true ? now(said, subject) : friends;
  };

const notSelf = (said: FriendSaid) => when(said.relationship !== identity.Relationship.SELF);

/** Why what needs the two to see each other cannot be done now, if so; `rule` says what it needs. */
function unseen(said: FriendSaid, userId: string, rule: string): Reason | undefined {
  if (!seeEachOther(said.location, ghostRuleFor(said.ghost, userId, said.now), said.now))
    return { key: rule };
  return said.own ? undefined : { key: "map:rules.needLocation" };
}

/** Whether only the viewer's own ghost mode stands between the two. */
const hiding = ({ location, ghost, now }: FriendSaid, userId: string) =>
  location !== undefined &&
  seeEachOther(location, geo.GhostMode.PRECISE, now) &&
  ghostRuleFor(ghost, userId, now) !== geo.GhostMode.PRECISE;

/** Within `radius` of each other. */
const near = (radius: number) =>
  amongFriends((said, { id }) => {
    const hidden = unseen(said, id, "map:rules.needPrecise");
    if (hidden) return hidden;
    const distance = distanceTo(said.own, said.location) ?? 0;
    return distance <= radius || { key: "map:rules.tooFar", distanceMeters: distance };
  });

/** Calling where calls are taken: their place is kept while the server has not said whether it has any. */
const calling = (calls: Told | undefined): Answer => {
  if (!calls) return "never";
  return calls === "unknown" ? { key: "chat:call.toast.unknown" } : true;
};

const FRIEND: readonly Action<"friend">[] = [
  // `ConversationService/OpenDirect`
  { id: "message", allowed: (said) => when(Boolean(said.reach?.messages)) },
  // `CallService/StartCall`; a call that already runs is joined.
  { id: "call", allowed: ({ reach }) => calling(reach?.calls) },
  {
    // `TripService/StartTrip`
    id: "wayThere",
    allowed: amongFriends(
      (said, { id }) =>
        unseen(said, id, hiding(said, id) ? "map:rules.hiddenFromThem" : "map:rules.trip") ?? true,
    ),
  },
  // `social.InteractionService/SendMapReaction`, `Bump`, `Buzz`, `Knock`
  { id: "react", allowed: friendsOnly },
  { id: "bump", allowed: near(BUMP_RADIUS_M) },
  { id: "buzz", allowed: near(BUZZ_RADIUS_M) },
  { id: "knock", allowed: friendsOnly },
  {
    // `PlanService/CreatePlan`
    id: "plan",
    path: ({ id }) => address("/plans/new", { invite: id }),
    allowed: friendsOnly,
  },
  {
    // Picked on the map, with others, for a place in the middle (`../meet`).
    id: "meet",
    path: ({ id }) => address("/map", { meet: id }),
    allowed: amongFriends(({ location }) =>
      location?.position ? true : { key: "map:rules.needPin" },
    ),
  },
  // `ConversationService/CreateGroup`
  { id: "hangout", allowed: friendsOnly },
  {
    // `MapStoryService/ListMapStories`
    id: "reel",
    allowed: amongFriends(({ reel }) => (reel === false ? { key: "map:stories.empty" } : true)),
  },
  {
    id: "showOnMap",
    path: ({ id, sosId }) => address("/map", { friend: id, sos: sosId }),
    allowed: friendsOnly,
  },
  // `SafetyService/CreatePlaceAlert`
  { id: "alert", allowed: friendsOnly },
  // `FriendService/UpdateFriendPrefs`
  { id: "star", allowed: friendsOnly, on: ({ starred }) => starred === true },
  { id: "profile", path: ({ handle }) => `/u/${seg(handle)}` },
  { id: "share" },
  // `LocationService/SetGhostMode`
  { id: "ghost", allowed: friendsOnly },
  { id: "report", allowed: notSelf },
];

// ── A place, a point, me ─────────────────────────────────────────────────────────────────────

/** A trip starts from where one is, so that has to be known. */
const located = ({ own }: { own?: OwnPosition }): Answer =>
  own === null ? { key: "map:rules.needLocation" } : true;

const mayName = ({ named }: Said["place"]) => when(named !== false);

const PLACE: readonly Action<"place">[] = [
  // What the server's list of the place gives this viewer (`../happenings`, `happenedAt`).
  { id: "happened", path: ({ id }) => address("/map", { place: id }) },
  // `PlaceService/CheckIn`: at a place that is named, it asks for no position.
  { id: "checkIn" },
  // `DropService/CreateDrop`
  { id: "drop", allowed: mayName },
  // `NoteService/CreateNote`; the composer says where a public note takes no place.
  { id: "note", allowed: mayName },
  { id: "plan", path: ({ id }) => address("/plans/new", { place: id }), allowed: mayName },
  // `TripService/StartTrip`
  { id: "wayThere", allowed: located },
  // The way there in a map app, which friends are not told of.
  { id: "directions" },
  // `BookmarkService/AddBookmark`, into お気に入り
  { id: "favorite", allowed: ({ mine }) => when(!mine), on: ({ favorite }) => favorite === true },
  { id: "share", allowed: ({ shared }) => when(shared !== false) },
  { id: "showOnMap", path: ({ id }) => address("/map", { place: id }) },
];

const POINT: readonly Action<"point">[] = [
  // `PlaceService/CheckIn` with the point itself
  { id: "checkIn" },
  { id: "drop" },
  { id: "note" },
  {
    id: "plan",
    path: (point) => address("/plans/new", { at: latLng(point), name: point.name }),
  },
  { id: "wayThere", allowed: located },
  { id: "directions" },
  // Its address on the map: a point is nothing the server counts shares of.
  { id: "share" },
  {
    id: "addPlace",
    path: ({ lat, lng, name }) =>
      address("/places/new", { lat: String(lat), lng: String(lng), name }),
  },
  { id: "showOnMap", path: (point) => address("/map", { at: latLng(point) }) },
];

/** One a day, once its prompt has come. */
const momentNow = ({ today }: Said["me"]): Answer => {
  if (!today) return true;
  if (!today.day) return { key: "errors:NO_PROMPT_YET" };
  return today.posted ? { key: "errors:ALREADY_POSTED" } : true;
};

/**
 * Everything one can make, for everyone: no account is without one of these for good (a missing
 * channel is made on the way). Only a note, a plan, a drop and a check-in take a place of their choosing.
 */
const ME: readonly Action<"me">[] = [
  // `NoteService/CreateNote`
  { id: "note" },
  // `StoryService/CreateStory`
  { id: "story" },
  { id: "short", path: () => "/shorts/new" },
  { id: "live", path: () => "/studio/live/new" },
  { id: "moment", path: () => "/moments/camera", allowed: momentNow },
  { id: "vlog", path: () => "/vlog/new" },
  // `PlaceService/CheckIn`, where the person is, whatever the map looks at.
  { id: "checkIn" },
  // `DropService/CreateDrop`: from the map alone, at what it looks at.
  { id: "drop", fits: ({ here }) => Boolean(here) },
  {
    id: "plan",
    path: ({ here, friend, group, community }) =>
      address("/plans/new", {
        invite: friend?.id,
        group,
        community,
        place: here?.placeId,
        at: here?.placeId ? undefined : latLng(here),
        name: here?.placeId ? undefined : here?.name,
      }),
  },
  // `ConversationService/CreateGroup`
  { id: "hangout" },
  { id: "video", path: () => "/studio/upload" },
];

/**
 * Where there is something to find, then what a page's own form sets up. The empty pages lead here
 * (`EMPTY`); whoever has something already finds each on its page.
 */
const START: readonly Action<"start">[] = [
  { id: "findFriends", path: () => "/friends?tab=find" },
  { id: "findCommunities", path: () => "/communities?tab=discover" },
  { id: "findPlaces", path: () => "/places?tab=search" },
  { id: "findChannels", path: () => "/notes/channels" },
  { id: "findVideos", path: () => "/watch" },
  { id: "readNotes", path: () => "/notes?tab=global" },
  { id: "watchShorts", path: () => "/shorts" },
  { id: "watchLive", path: () => "/live" },
  { id: "openMap", path: () => "/map" },
  { id: "openChat", path: () => "/chat" },
  { id: "openFriends", path: () => "/friends" },
  { id: "openQuestions", path: () => "/ask/inbox" },
  { id: "praise", path: () => "/ask/polls" },
  { id: "missions", path: () => "/quest" },
  { id: "stampStore", path: () => "/stamps" },
  { id: "bonus", path: () => "/wallet" },
  { id: "buyCoins", path: () => "/wallet/buy" },
  { id: "announcements", path: () => "/announcements" },
  // `ConversationService/OpenDirect`, with whom is chosen there.
  { id: "newChat" },
  { id: "community", path: () => "/communities/new" },
  { id: "addPlace", path: () => "/places/new" },
  { id: "datePoll", path: () => "/plans/polls/new" },
  { id: "makeEmoji", path: () => "/emoji/new-emoji" },
  // `CountdownService`
  { id: "countdown" },
  // `CircleService`, `ListService`, `AntennaService`, `ChannelService`
  { id: "circle" },
  { id: "noteList" },
  { id: "antenna" },
  { id: "noteChannel" },
  // `QuestionService`, `PromptService`
  { id: "askBox" },
  { id: "prompt" },
  // `SpaceService/CreateSpace` now, `SpaceService/ScheduleSpace` for later
  { id: "space" },
  { id: "spaceLater" },
  // `SchoolService`
  { id: "term" },
  { id: "assignment" },
  { id: "exam" },
  { id: "studyRoom" },
  { id: "studyLog" },
  { id: "makeStamp" },
];

const OWN_PIN: readonly Action<"ownPin">[] = [
  { id: "checkIn" },
  { id: "note" },
  { id: "plan", path: () => "/plans/new" },
  { id: "reel" },
  // `LocationService/CreateLiveShare`
  { id: "shareLocation" },
  { id: "ghost" },
];

// ── A post ───────────────────────────────────────────────────────────────────────────────────

/** Answered in words of one's own; the other kinds have comments below them. */
const ANSWERED: readonly PostKind[] = ["note", "story", "moment"];
const SAVED: readonly PostKind[] = ["note", "short", "video", "stream"];
/** Nobody reacts to or answers these of their own. */
const FOR_OTHERS: readonly PostKind[] = ["story", "moment"];

/** Answered in the author's chat (`ConversationService/OpenDirect`), so only if they take messages. */
const BY_MESSAGE: readonly PostKind[] = ["story", "moment"];

const POST_PAGE: Record<PostKind, string> = {
  note: "/notes",
  short: "/shorts",
  video: "/watch",
  stream: "/live",
  story: "/stories",
  moment: "/moments",
  vlog: "/vlog",
  question: "/ask/q",
};

const LOCKED: Reason = { key: "errors:MOMENT_LOCKED" };

const toOthers = (said: Said["post"], kind: PostKind): Answer =>
  said.mine && FOR_OTHERS.includes(kind) ? "never" : said.locked ? LOCKED : true;

const POST: readonly Action<"post">[] = [
  { id: "react", allowed: (said, { kind }) => toOthers(said, kind) },
  {
    // One slot: an answer or the comments, by the kind.
    id: "answer",
    fits: ({ kind }) => ANSWERED.includes(kind),
    allowed: (said, { kind }) =>
      BY_MESSAGE.includes(kind) && !said.reach?.messages ? "never" : toOthers(said, kind),
  },
  {
    id: "comments",
    fits: ({ kind }) => !ANSWERED.includes(kind),
    allowed: (said) => when(said.comments !== false),
  },
  {
    id: "share",
    fits: ({ kind }) => shareSurfaces(SHARED_AS[kind]).length > 0,
  },
  { id: "save", fits: ({ kind }) => SAVED.includes(kind), on: ({ saved }) => saved === true },
  { id: "showOnMap", path: ({ onMap, ...post }) => (onMap ? postOnMapPath(post) : undefined) },
  { id: "place", path: ({ placeId }) => placeId && `/places/${seg(placeId)}` },
  {
    id: "author",
    path: ({ author }) => author && `/${author.channel ? "c" : "u"}/${seg(author.handle)}`,
  },
  { id: "open", path: ({ kind, id }) => `${POST_PAGE[kind]}/${seg(id)}` },
  // `WhereService/RemoveWhere`: the post stays
  { id: "takeOff", allowed: (said) => when(said.mine && Boolean(said.whereId)) },
  // Each kind's own service
  { id: "delete", fits: ({ kind }) => deletable(kind), allowed: (said) => when(said.mine) },
  { id: "report", allowed: (said) => when(!said.mine) },
];

const SHARED_AS = {
  note: "note",
  short: "short",
  video: "video",
  stream: "live",
  story: "story",
  moment: "moment",
  vlog: "vlog",
  question: "question",
} as const satisfies Record<PostKind, Parameters<typeof shareSurfaces>[0]>;

// ── A plan ──────────────────────────────────────────────────────────────────────────────────

/** Nobody has to be where a plan was to be: it is read about first. */
const calledOff = ({ status }: Said["plan"]) => status === plans.PlanStatus.CANCELLED;

/**
 * A place with a point is gone to from here, and its sheet on the map has 経路; one that is only
 * words has no point to go to, and a map app looks the words up.
 */
const GO_THERE: readonly Action<"plan">[] = [
  { id: "wayThere", fits: ({ at }) => Boolean(at), last: calledOff },
  { id: "directions", fits: ({ at, called }) => !at && Boolean(called), last: calledOff },
];

const isMember = (viewer: CommunityViewer | undefined) =>
  viewer?.status === community.MembershipStatus.MEMBER;

/** Joining: for whoever is not in, unless they were put out. A request on its way is its state. */
const mayJoin = (viewer: CommunityViewer | undefined) =>
  when(!isMember(viewer) && viewer?.status !== community.MembershipStatus.BANNED);

/** A member's action: not theirs without the permission, and not while they are timed out. */
function asMember(
  { viewer, now }: { viewer: CommunityViewer | undefined; now: number },
  permission?: community.Permission,
): Answer {
  if (!viewer || !isMember(viewer)) return "never";
  if (permission !== undefined && !viewer.permissions.includes(permission)) return "never";
  return toMillis(viewer.timeoutUntil) > now ? { key: "errors:TIMED_OUT" } : true;
}

/** A hidden community is not known outside of it, and neither is what happens in it. */
const mayShare = ({ visibility }: { visibility: community.CommunityVisibility }) =>
  when(visibility !== community.CommunityVisibility.HIDDEN);

const hasAnswered = (rsvp: plans.Rsvp) =>
  rsvp !== plans.Rsvp.UNSPECIFIED && rsvp !== plans.Rsvp.INVITED;

/** Whose plan it is decides who answers: the people in one among friends, a community's members. */
const PLAN: readonly Action<"plan">[] = [
  // One slot: who is not a member joins the community where a member answers.
  { id: "joinCommunity", allowed: ({ community: c }) => (c ? mayJoin(c.viewer) : "never") },
  {
    // `PlanService/RespondToPlan`; the host of a plan among friends is coming anyway.
    id: "join",
    // Who has answered is not asked to join: their answer stands beside it, and this changes it.
    called: ({ myRsvp }) => (hasAnswered(myRsvp) ? "plans:rsvp.change" : undefined),
    allowed: ({ community: c, ...said }) => {
      const taker = c ? asMember(c) : when(said.myRole !== plans.PlanRole.HOST);
      if (taker === "never") return taker;
      if (said.status === plans.PlanStatus.CANCELLED) return { key: "errors:PLAN_CANCELLED" };
      return said.over ? { key: "errors:PLAN_OVER" } : taker;
    },
  },
  ...GO_THERE,
  { id: "comments" },
  { id: "share", allowed: ({ community: c }) => (c ? mayShare(c) : true) },
  { id: "showOnMap", path: ({ id, at }) => at && planOnMapPath(id) },
];

// ── A community, a group ─────────────────────────────────────────────────────────────────────

const COMMUNITY: readonly Action<"community">[] = [
  { id: "joinCommunity", allowed: ({ viewer }) => mayJoin(viewer) },
  // `CommunityBoardService/CreateThread`; asking the community is a thread too. Boards say `can_post`.
  {
    id: "thread",
    allowed: (said) => {
      const member = asMember(said, community.Permission.POST);
      return member === true && said.posts === false
        ? { key: "community:channel.moderatorsOnly" }
        : member;
    },
  },
  {
    // `PlanService/CreatePlan` with the community as its circle
    id: "communityPlan",
    path: ({ handle }) => address("/plans/new", { community: handle, circle: "community" }),
    allowed: (said) => asMember(said, community.Permission.CREATE_EVENT),
  },
  {
    // With the friends among its members: `CreatePlan` takes no others.
    id: "plan",
    path: ({ handle }) => address("/plans/new", { community: handle }),
    allowed: ({ viewer }) => when(isMember(viewer)),
  },
  { id: "invite", allowed: (said) => asMember(said, community.Permission.CREATE_INVITE) },
  { id: "share", allowed: mayShare },
  { id: "report", allowed: ({ viewer }) => when(viewer?.role !== community.MemberRole.OWNER) },
];

const GROUP: readonly Action<"group">[] = [
  { id: "message", path: ({ conversationId }) => `/chat/${seg(conversationId)}` },
  // `CallService/StartCall`; a call that already runs is joined.
  { id: "call", allowed: ({ open, calls }) => calling(open && calls) },
  {
    // With the friends among its members, the others named: `CreatePlan` takes only friends.
    id: "plan",
    path: ({ conversationId }) => address("/plans/new", { group: conversationId }),
    allowed: ({ open }) => when(open),
  },
  {
    id: "showOnMap",
    // Its members who are the viewer's friends: a group shows nobody's position.
    path: ({ conversationId }) => address("/map", { group: conversationId }),
    allowed: ({ open }) => when(open),
  },
  // `ConversationService/AddMembers`
  {
    id: "invite",
    allowed: ({ open, adds, full }) =>
      !open || !adds ? "never" : full ? { key: "errors:TOO_MANY_MEMBERS" } : true,
  },
  // Started from the group, with everyone in it asked in: `VideoPartyService/CreateParty`,
  // `StudyRoomService/CreateRoom` with its `group_id`.
  { id: "party", allowed: ({ open, rooms }) => when(open && rooms) },
  { id: "studyRoom", allowed: ({ open, rooms }) => when(open && rooms) },
];

const GATHERING: readonly Action<"gathering">[] = [
  {
    // `TripService/StartTrip`
    id: "wayThere",
    fits: ({ at }) => Boolean(at),
    allowed: (said) => (said.among ? { key: "map:gathering.youAreHere" } : located(said)),
  },
  // `social.InteractionService/SendMapReaction`, to all of them at once
  { id: "react" },
  {
    id: "plan",
    path: ({ memberIds, at }) =>
      memberIds.length > 0
        ? address("/plans/new", {
            invite: memberIds.join(","),
            at: latLng(at),
            name: at?.name,
          })
        : undefined,
  },
  { id: "showOnMap", path: ({ id }) => address("/map", { gathering: id }) },
];

/** Where those in it are. It keeps its place while none of them is on the map: they come and go. */
const ROOM: readonly Action<"room">[] = [
  {
    id: "showOnMap",
    path: ({ id, friendId }) =>
      friendId ? address("/map", { friend: friendId }) : roomOnMapPath(id),
    allowed: ({ onMap }) => onMap || { key: "map:rules.needPin" },
  },
];

// ── A photo or video ──────────────────────────────────────────

/** Shown for a day or to those who posted theirs: for the eyes, and never to be kept by others. */
const ONLY_TO_SEE: readonly Said["media"]["from"][] = ["story", "moment"];

const mayKeep = ({ from, mine }: Said["media"]): Answer =>
  when(mine || !ONLY_TO_SEE.includes(from));

const hasFile = ({ file }: Subjects["media"]) => Boolean(file);

const MEDIA: readonly Action<"media">[] = [
  { id: "keep", fits: hasFile, allowed: mayKeep },
  { id: "sendOut", fits: hasFile, allowed: mayKeep },
];

/** Every subject and its actions, in the one order they have on every surface. */
export const SUBJECT_ACTIONS: { readonly [K in SubjectKind]: readonly Action<K>[] } = {
  friend: FRIEND,
  place: PLACE,
  point: POINT,
  me: ME,
  start: START,
  post: POST,
  plan: PLAN,
  community: COMMUNITY,
  group: GROUP,
  gathering: GATHERING,
  room: ROOM,
  ownPin: OWN_PIN,
  media: MEDIA,
};

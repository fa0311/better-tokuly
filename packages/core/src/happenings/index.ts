/**
 * The happenings layer of the live map, shared by the web and the app: what
 * friends do anywhere in the product, as things drawn at their pin or at the
 * place. `find` one post on it, `recap` one trip, `replay` one day, `listing` holds what the server says happened, `sources` makes it and
 * what each feature knows into happenings, `model` says what is on the layer
 * and when it goes (the ghost rule, `docs/domains/geo.md`), `layout` what of it
 * a view shows; `echo` finds what was here before. Drawing it, and asking the features, stay in each app.
 */

export { type BadgeLook, type BadgeTone, badgeLook } from "./badge";
export { type Ago, agoText, ECHO_LASTS_MS, echoPlace } from "./echo/place";
export {
  type FoundPost,
  findPost,
  momentOnMap,
  type PostClients,
  postIn,
  postListing,
} from "./find";
export { mapFlights } from "./flights";
export { glowData, glowLayers, type HotSpot, hotSpots } from "./glow";
export { AROUND_METERS, happenedAt, happenedQuery, type Spot } from "./here";
export { IDLE_MOTION_MS, stirredBy } from "./idle";
export {
  BADGE_POINTS,
  BUBBLE_POINTS,
  bubbleBudget,
  type Cover,
  type Drawn,
  drawnAt,
  type Form,
  type LayoutInput,
  layOut,
  type PinHost,
} from "./layout";
export {
  type Area,
  applyFeedEvent,
  areaOf,
  dayQuery,
  dropSubject,
  HAPPENING_KEYS,
  type HappeningDay,
  happeningQueries,
  type Listing,
  pinnedReader,
  takeOffMap,
} from "./listing";
export {
  arrivals,
  byUrgency,
  countdown,
  type DropSeen,
  type FlagSubject,
  type Flight,
  flightEnds,
  HAPPENING_KINDS,
  type Happening,
  type HappeningKind,
  joinedPairs,
  type LayerInput,
  type LayerState,
  mayTakeOff,
  NO_HAPPENINGS,
  nextLayer,
  type Point,
  pinnedChanged,
  type Sight,
  sightOf,
  type Way,
} from "./model";
export {
  allAnswered,
  type HappeningsConnection,
  happeningsOf,
  hearHappenings,
  type MapReads,
  pullHappenings,
  roomsOf,
  standingHeld,
} from "./on-map";
export { stillThere } from "./posted";
export { recapIn, recapListing, wayMeters } from "./recap";
export {
  REEL_LINE,
  REEL_LINES,
  type ReelEntry,
  reelAt,
  reelEntry,
  reelPeople,
  reelQuery,
  reelTrayQuery,
} from "./reel";
export {
  markIndex,
  nextMark,
  ownReplay,
  playedFor,
  playsFrom,
  popsBetween,
  REPLAY_SPEEDS,
  type Replay,
  type ReplayMoment,
  type ReplayRoute,
  type ReplaySpan,
  type ReplaySpeed,
  replayAt,
  replayOf,
  replaySpan,
  STEP_MS,
  type Traveller,
} from "./replay";
export { dayToPlay, NO_REPLAY, type ReplayState, replayOpened } from "./replay-open";
export {
  isEmptyDay,
  type OwnWay,
  ownWay,
  type ReplayNote,
  replayLoaded,
  replayMoved,
  replayNote,
  replayPlayed,
  replayRested,
  replayToggled,
  showsDay,
} from "./replay-state";
export {
  callHappenings,
  listedHappenings,
  merged,
  musicHappenings,
  openRooms,
  planHappenings,
  planMark,
  planThing,
  roomHappenings,
  type Standing,
  type Venue,
  withNewest,
} from "./sources";
export { mapLookQuery, type OpenedMarks, tellOpened, unseenOf, withOpened } from "./unseen";

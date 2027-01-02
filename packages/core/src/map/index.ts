/**
 * Map logic every app shares: query keys, the rules of a friend's pin (live,
 * stale, moving, blurred, ghost mode), screen clustering and fanning,
 * polylines and distances, the edits that keep live locations current, the
 * rules of reporting the device's own fixes, SOS, what a link to the map is about, travel times and the map style. The map view,
 * the camera and reading the device's position stay in each app.
 */

export {
  dropPath,
  type FootprintsOf,
  footprintsOf,
  footprintsPath,
  foundPath,
  type MapPoint,
  type MapSubject,
  mapSubject,
  NO_SUBJECT,
  POST_KINDS,
  type PostKind,
  type PostRef,
  planOnMapPath,
  pointFrom,
  pointOf,
  postOf,
  postOnMapPath,
  pressedPoint,
  reelPath,
  replayDayOf,
  replayPath,
  roomOnMapPath,
  type Whereabouts,
  wherePath,
  wherePoint,
  whereQuery,
} from "./address";
export {
  type AlertSpot,
  alertRow,
  alertSpots,
  alertsAskingMe,
  alertsChanged,
  createAlert,
  isLabelled,
  PLACE_LABEL_KEYS,
  placeAlertsQuery,
} from "./alerts";
export {
  askForBump,
  bumpsQuery,
  type ClaimProblem,
  claimProblem,
  GRAVITY,
  PRECISE_ENOUGH_METERS,
  shakeListener,
} from "./bump";
export { type GhostClient, liftSharingDefault } from "./consent";
export { ROW_UNKNOWN, type RowStands, rowStands } from "./day-row";
export {
  bumpEffect,
  bumpFlying,
  burstTop,
  type Confetti,
  confetti,
  effectHub,
  effectId,
  effectShake,
  effectVibration,
  effectWords,
  type Flying,
  fliesAsPicture,
  flightEdge,
  flightLanding,
  flightTop,
  giftFlying,
  type MapEffect,
  type Room,
  reactionFlying,
  SAID_WITH_EFFECTS,
  type Shake,
  socialEffect,
  stepsFlying,
} from "./effects";
export { flightMs, type Look } from "./flight";
export {
  ACTIVITY_EMOJI,
  type FriendChip,
  type FriendFact,
  friendChips,
  friendFacts,
  LOW_BATTERY,
} from "./friend-facts";
export { friendPinTold, mapFriendsQuery, readFriends } from "./friends";
export { gatheringEnded, gatheringsQuery, gatheringTold } from "./gatherings";
export type { GeoFeature, GeoFeatures, GeoGeometry, GeoRing } from "./geojson";
export {
  GHOST_MODES,
  GHOST_SAID,
  GHOST_SEARCH_FROM,
  GHOST_TIMERS,
  type GhostRow,
  ghostForEveryone,
  ghostModeKey,
  ghostRows,
  ghostSettingsQuery,
  nextGhostEnd,
  rereadAtGhostEnd,
} from "./ghost";
export { distanceBetween, friendsAtAGlance, type Glance } from "./glance";
export { hereOnMap } from "./here";
export { mapKeys } from "./keys";
export {
  askedForSnapshot,
  cleared,
  type LiveLocations,
  NO_LOCATIONS,
  withKeptPins,
  withLocation,
  withoutFriend,
  withPresence,
  withSnapshot,
} from "./live";
export { freeAreaPath, friendMarks, type MarkReads, nextClassStart } from "./marks";
export { ME_PARTS, ME_SUBTITLES, type MePart, meCounts } from "./me";
export {
  BLURRED_STALE_AFTER_MS,
  BUMP_RADIUS_M,
  BUZZ_RADIUS_M,
  byDistance,
  circleRing,
  decodePolyline,
  distanceTo,
  type Fanned,
  fanOut,
  ghostRuleFor,
  ghostSummary,
  isBlurred,
  isMoving,
  MOVING_SPEED_MPS,
  type PinState,
  pinState,
  STALE_AFTER_MS,
  seeEachOther,
  stayMillis,
} from "./model";
export {
  alertPlaceName,
  geoEventTold,
  type MapNews,
  type MapWords,
  SAID_AS_NEWS,
  tripDestinationName,
} from "./news";
export { isTurned } from "./north";
export { type KeptView, keptView, type OpeningView, openingView, STREETS_ZOOM } from "./opening";
export { type FriendMark, PIN, pinMarks, pinsNamed, STACK_POINTS } from "./pin";
export { type PlaceWords, placeText, placeWords } from "./place-text";
export {
  livePlaceQuery,
  ON_THE_MAP_HINTS,
  type OnTheMapChoice,
  onTheMapChoice,
  onTheMapHint,
  postedPlaceQuery,
  postedPlaceRefusal,
  postedPlaceStartsOff,
  postingFixQuery,
} from "./posted-place";
export {
  mapViewsQuery,
  QUICK_REACTIONS,
  RECAP_AFTER_MS,
  RECAP_APART_MS,
  reactionRecap,
} from "./reactions";
export {
  awaitsAnswer,
  type Delivery,
  type DeliveryState,
  deliveryState,
  finiteOrUndefined,
  freshFixDue,
  isMovingFix,
  type LastReport,
  locationSample,
  MOVED_METERS,
  mayFallBack,
  NOTHING_DELIVERED,
  nextReport,
  nextSequence,
  type OwnPosition,
  onConnectionBack,
  type ReportCadence,
  type ReportDecision,
  reportDecision,
  reportSample,
  retryNow,
  type SampleContext,
  skippedSuffices,
  withReport,
} from "./reporting";
export {
  createShare,
  liveSharesQuery,
  revokeShare,
  runningShares,
  SHARE_DURATIONS,
} from "./shares";
export {
  type ActiveSos,
  activeSosQuery,
  SOS_COUNTDOWN_SECONDS,
  SOS_HOLD_MS,
  SOS_TIMEOUT_MS,
  type SosClient,
  sosEnded,
  sosRuns,
  sosTold,
  sosUserIds,
  withSos,
} from "./sos";
export {
  CLOSEST_ZOOM,
  openStack,
  type PinStack,
  pinStacks,
  type ScreenPin,
  type StackPin,
  screenStacks,
} from "./stacks";
export { MAP_STATES, type MapState, mapState } from "./state";
export { buildMapStyle, type MapStyleId, type TileConfig } from "./style";
export { type FoundSubject, findSubject, type SubjectClients } from "./subject";
export {
  type FriendPositions,
  friendsTold,
  keepPositions,
  type MapConnection,
  type MapFrame,
  positionsQuery,
} from "./sync";
export { travelTime } from "./travel";
export {
  activeTripsQuery,
  directionsQuery,
  endTrip,
  isTripTo,
  planTripsQuery,
  planTripWord,
  startTrip,
  TRAVEL_MODES,
  type TripDestination,
  type TripTarget,
  tripArrival,
  tripGone,
  tripPushed,
  tripsOf,
  tripTo,
  tripTold,
  wayTo,
} from "./trips";

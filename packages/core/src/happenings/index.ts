/**
 * The happenings layer of the live map, shared by the web and the app: what
 * friends do anywhere in the product, as things drawn at their pin or at the
 * place. `model` says what a person's part of the layer is and when it goes
 * (the ghost rule, `docs/domains/geo.md`), `layout` what of it a view shows,
 * `sources` how each feature's answers become happenings. Drawing it, and
 * asking the features, stay in each app.
 */
export {
  BADGE_POINTS,
  BUBBLE_POINTS,
  bubbleBudget,
  type Drawn,
  drawnAt,
  type Form,
  type LayoutInput,
  layOut,
  type PinHost,
} from "./layout";
export {
  arrivals,
  byUrgency,
  countdown,
  type Flight,
  flightEnds,
  gatheredRooms,
  HAPPENING_KINDS,
  type Happening,
  type HappeningKind,
  type LayerInput,
  type LayerState,
  NO_HAPPENINGS,
  nextLayer,
  type Point,
  type Sight,
  sightOf,
  takeOff,
} from "./model";
export {
  activityEntries,
  activityHappenings,
  bumpFlight,
  callHappenings,
  eventHappenings,
  giftFlight,
  liveHappenings,
  mapStoryHappenings,
  merged,
  momentHappenings,
  planHappenings,
  roomHappenings,
  storyHappenings,
} from "./sources";

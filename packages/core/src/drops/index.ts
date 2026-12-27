/**
 * Drops, shared by the web and the app: something left at a place for friends, sealed until they
 * are there (`docs/domains/geo.md`, "Drops"). `queries` reads one and who opened it, `open` opens
 * it, `leave` makes one, `rules` is its form, `gift` the coins in it. How it stands on the map is `../happenings`.
 */
export { dropGiftTermsQuery, type GiftLine, giftAmounts, giftFor, giftLine } from "./gift";
export {
  type DropAttempt,
  type DropDraft,
  type DropSpot,
  dropAttempt,
  dropRequest,
  leaveDrop,
  mayLeave,
  takeBackDrop,
  WHOM,
  type Whom,
  whomLabel,
} from "./leave";
export { openDrop, seemsThere } from "./open";
export {
  dropEndsOn,
  dropOpeningsQuery,
  dropQuery,
  foundWords,
  type OpeningPage,
} from "./queries";
export {
  DROP_FIELD_OF_REASON,
  DROP_PEOPLE_MAX,
  DROP_PICTURES_MAX,
  DROP_TEXT_MAX,
  dropTextRule,
} from "./rules";

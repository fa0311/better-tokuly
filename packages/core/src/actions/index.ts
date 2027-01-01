/**
 * What a person can do with what is in front of them. A destination has one home
 * (`@tokuly/core/navigation`); an action is offered everywhere its subject is shown, with the
 * subject filled in (`docs/develop/ui.md`, "Navigation"). `vocabulary` names every action,
 * `subjects` lists each subject's in their one order with where they lead and who has them,
 * `offers` says what of it a surface shows, `next` what a finished action or a notification leads
 * on to, `empty` (an entry of its own) what fills a page with nothing on it yet. Both apps draw
 * from these; the functions behind the actions that are no address, and the drawing, are each
 * app's.
 */
export { BELONGED, DELETING, type DeletablePost, deletable } from "./deleting";
export {
  ABOUT,
  AFTER,
  momentThings,
  nextStep,
  noteThings,
  ON_MAP,
  STEP_SHOWN_MS,
  type Step,
  type Steps,
  type Things,
  vlogThings,
} from "./next";
export {
  callAgain,
  chatAdds,
  gatheringOffers,
  messageTo,
  type Offers,
  offers,
  roomOfCall,
  roomOnMap,
  type Slot,
  SURFACES,
  type Surface,
} from "./offers";
export { type Question, REFUSED, refusedBy, sendYes } from "./question";
export { placeOffers } from "./spots";
export {
  type Action,
  type Client,
  type MeNow,
  type Point,
  type PostKind,
  type Reason,
  type Said,
  SUBJECT_ACTIONS,
  type SubjectKind,
  type Subjects,
  type Told,
} from "./subjects";
export { ACTIONS, type ActionIconName, type ActionId, ADULTS_ONLY } from "./vocabulary";

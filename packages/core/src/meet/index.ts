/**
 * Meeting halfway: several friends picked on the live map, the fair middle between them, and the
 * places around it, as the start of a plan (`docs/domains/geo.md`, "Meeting halfway"). All of it is
 * reckoned on the viewer's device from the pins their map shows; the apps draw it.
 */

export { fairMiddle, type Middle, middleOf } from "./middle";
export {
  MEET_LEAST,
  MEET_MOST,
  type MeetNote,
  meetNote,
  pickable,
  pickedWith,
  stillThere,
  toggled,
} from "./picking";
export { meetPlanPath, type Proposal, placesAround, proposals } from "./places";

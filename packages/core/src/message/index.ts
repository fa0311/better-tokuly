/**
 * Writing and reading a message, the same in every room (a talk, a thread, a comment, a live chat,
 * a watch party): what is completed while typing, the one order of what can be added, and the one
 * order of what can be done to a message.
 */
export { ADDS, type AddKey, inComposerOrder, leftToSay } from "./composer";
export { followedMenu, inMenuOrder, isGrave, LINE_ACTIONS, type LineActionKey } from "./line";
export {
  type Completes,
  changed,
  completed,
  inserted,
  type Letter,
  lettersOf,
  type Typing,
  textOf,
  typingAt,
} from "./typing";

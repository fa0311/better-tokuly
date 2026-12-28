/**
 * Writing and reading a message, the same in every room (a talk, a thread, a comment, a live chat,
 * a watch party): what is completed while typing, and the one order of what can be added.
 */
export { ADDS, type AddKey, inComposerOrder, leftToSay } from "./composer";
export { type Completes, completed, inserted, type Typing, typingAt } from "./typing";

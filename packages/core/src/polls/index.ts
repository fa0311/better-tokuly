/**
 * Polls, the same wherever one is asked (a note, a thread, a stream, a conversation): what a card
 * draws (`./view`), what an editor writes (`./draft`) and what a vote comes back with (`./vote`). Each
 * place's own calls are in its area.
 */
export * from "./draft";
export * from "./view";
export * from "./vote";

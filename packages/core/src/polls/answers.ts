import { answers } from "../answers";

/** What a poll says, wherever it is held (`../answers`): a vote is an answer given, as one to a plan. */
export const POLLS_ANSWERS = answers("polls", {
  "card.voted": "done",
  "card.retracted": "told",
});

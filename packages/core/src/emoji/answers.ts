import { answers, onlyOn } from "../answers";

/** What emoji says (`../answers`). */
export const EMOJI_ANSWERS = answers("emoji", {
  "errors:DECK_TOO_LONG": "failed",
  "deck.unpinned": "done",
  "deck.pinned": "done",
  "submissions.withdrawn": "done",
  "submit.added": "done",
  "submit.sent": "done",
  "submissions.resubmitted": "done",
  "submissions.saved": "done",
  ...onlyOn("web", "the emoji deck is arranged on the web", {
    "deck.resetDone": "done",
    "deck.recentCleared": "done",
    "deck.already": "told",
  }),
});

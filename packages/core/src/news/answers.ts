import { answers, onlyOn } from "../answers";

/** What news says (`../answers`). */
export const NEWS_ANSWERS = answers("news", {
  "interests.resetDone": "done",
  ...onlyOn("web", "only the web has the staff's actions", {
    "staff.articleRemoved": "done",
  }),
});

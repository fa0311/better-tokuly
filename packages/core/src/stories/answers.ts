import { answers, onlyOn } from "../answers";

/** What stories says (`../answers`). */
export const STORIES_ANSWERS = answers("stories", {
  "create.posted": "done",
  "highlights.deleted": "told",
  "highlights.saved": "done",
  "highlights.created": "done",
  "highlights.added": "done",
  "highlights.alreadyIn": "done",
  "viewer.replied": "told",
  "viewer.deleted": "told",
  ...onlyOn("app", "the web has a page to say it on", {
    "page.gone": "told",
  }),
});

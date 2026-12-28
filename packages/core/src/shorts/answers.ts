import { answers, onlyOn } from "../answers";

/** What shorts says (`../answers`). */
export const SHORTS_ANSWERS = answers("shorts", {
  "create.done": "done",
  "edit.saved": "done",
  "studio.deleted": "done",
  "studio.pinned": "done",
  "studio.unpinned": "done",
  ...onlyOn("web", "the app's feed has no way to say it", {
    "notInterested.done": { tone: "told", step: "notInterested.undo" },
  }),
  ...onlyOn("web", "any file can be dropped there; the app's chooser offers upright videos alone", {
    "create.notVideo": "failed",
    "errors:SHORT_NOT_VERTICAL": "failed",
  }),
  ...onlyOn(
    "web",
    "the web waits for the short on its page; the app goes on without it (`create.done`)",
    {
      "create.published": "done",
      "create.cancelled": "told",
    },
  ),
});

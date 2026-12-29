import { answers, onlyOn } from "../answers";

/** What shorts says (`../answers`). */
export const SHORTS_ANSWERS = answers("shorts", {
  "create.done": "done",
  "edit.saved": "done",
  "studio.deleted": "done",
  "studio.pinned": "done",
  "studio.unpinned": "done",
  "notInterested.done": { tone: "told", step: "notInterested.undo" },
  "errors:SHORT_NOT_VERTICAL": "failed",
  ...onlyOn("web", "any file can be dropped there; the app's chooser offers videos alone", {
    "create.notVideo": "failed",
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

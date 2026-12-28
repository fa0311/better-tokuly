import { answers, onlyOn } from "../answers";

/** What comments says (`../answers`). */
export const COMMENTS_ANSWERS = answers("comments", {
  "toast.deleted": "done",
  "toast.hidden": "done",
  "toast.blocked": "done",
  "composer.held": "told",
  "toast.unblocked": "done",
  "toast.approved": "done",
  ...onlyOn("web", "the app does not pin a comment", {
    "toast.pinned": "done",
    "toast.unpinned": "done",
  }),
});

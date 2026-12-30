import { answers } from "../answers";

/** What engagement says (`../answers`). */
export const ENGAGEMENT_ANSWERS = answers("engagement", {
  "stories:viewer.replied": "told",
  "bookmarks.removed": "told",
  "bookmarks.changed": "done",
  "bookmarks.created": "done",
  "bookmarks.collectionDeleted": "told",
  "bookmarks.saved": { tone: "done", step: "bookmarks.choose" },
  "map:happenings.takenOff": "done",
  "report.filesFailed": "failed",
  "report.messageFailed": "failed",
  "report.sent": { tone: "done", step: "report.viewMine" },
  "bookmarks.removedFromCollection": "told",
  "share.notEmbeddable": "failed",
  // A post deleted wherever it is shown (`DELETING` of `../actions`).
  "notes:toast.deleted": "done",
  "stories:viewer.deleted": "done",
  "moments:card.deleted": "done",
  "moments:vlog.detail.deleted": "done",
  "shorts:studio.deleted": "done",
  "video:studio.toast.deleted": "done",
});

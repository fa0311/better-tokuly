import { answers, onlyOn } from "../answers";

/** What stamps says (`../answers`). */
export const STAMPS_ANSWERS = answers("stamps", {
  "toast.installed": "done",
  "toast.uninstalled": "done",
  "toast.personalCreated": "done",
  "toast.recentsCleared": "done",
  "toast.purchased": "done",
  "toast.savedPack": "done",
  "toast.savedPersonal": "done",
  "toast.alreadySaved": "told",
  "toast.deleted": "done",
  "toast.renamed": "done",
  "toast.published": "done",
  "toast.submitted": "done",
  "toast.unpublished": "done",
  "toast.packDeleted": "done",
  "toast.packSaved": "done",
  "studio.pack.tooMany": "told",
  "toast.stampsAdded": "done",
  "studio.pack.uploadFailed": "failed",
  "toast.coverSet": "done",
  "toast.stampRemoved": "done",
  "toast.packCreated": "done",
  ...onlyOn("web", "the staff's pages are the web's", {
    "toast.trusted": "done",
    "toast.untrusted": "done",
    "toast.approved": "done",
    "toast.rejected": "done",
    "toast.featured": "done",
    "toast.unfeatured": "done",
  }),
  ...onlyOn("web", "any file can be dropped there; the app's chooser offers pictures alone", {
    "editor.notAnImage": "failed",
  }),
});

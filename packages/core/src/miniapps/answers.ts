import { answers, onlyOn } from "../answers";

/** What miniapps says (`../answers`). */
export const MINIAPPS_ANSWERS = answers("miniapps", {
  "about.removed": "done",
  "wallet:appPayment.trial.paid": "done",
  "wallet:appPayment.paid": "done",
  "share.done": "done",
  "places:editor.noPosition": "failed",
  "menu.revoked": "done",
  mismatch: "failed",
  ...onlyOn("web", "the staff's pages are the web's", {
    "review.approved": "done",
    "review.rejected": "done",
    "review.takenDown": "done",
  }),
});

import { answers, onlyOn } from "../answers";

/** What map says (`../answers`). */
export const MAP_ANSWERS = answers("map", {
  "bump.needLocation": "failed",
  "bump.requestSent": "done",
  "bump.nobody": { tone: "told", icon: "🤷" },
  "safety.createdPending": "done",
  "safety.created": "done",
  "drops.form.done": "done",
  "drops.opened": "done",
  "drops.deleted": "done",
  "replay.sos": "told",
  "meet.sos": "told",
  "sharing.turnedOn": "done",
  "sharing.stoppedToast": "done",
  "reactions.sent": { tone: "done", staysMs: 1500 },
  "safety.approved": "done",
  "safety.declined": "done",
  "safety.deleted": "done",
  "sos.resolved": "done",
  "shares.created": "done",
  "shares.revoked": "done",
  "subject.gone": "told",
  "trips.started": "done",
  "trips.ended": "done",
  "drops.gone": "told",
  "ghost.set.precise": "done",
  "ghost.set.blurred": "done",
  "ghost.set.frozen": "done",
  "nudge.buzzSent": "done",
  "nudge.knockSent": "done",
  ...onlyOn("web", "a private window forgets the choice; the phone keeps it", {
    "sharing.turnedOnThisVisit": { tone: "done", staysMs: 8000 },
  }),
  ...onlyOn("app", "the web draws the meeting over its map, in the same words", {
    "reactions.bumped": "done",
  }),
});

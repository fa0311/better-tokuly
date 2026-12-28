import { answers, onlyOn } from "../answers";

/** What notifications says (`../answers`). */
export const NOTIFICATIONS_ANSWERS = answers("notifications", {
  "toast.markedRead": "done",
  "pause.toast.paused": "done",
  "pause.toast.resumed": "done",
  "muted.toast.unmuted": "done",
  "muted.toast.muted": "done",
  "quiet.zoneChanged": "done",
  "push.toast.enabled": "done",
  "push.toast.disabled": "done",
  ...onlyOn("web", "the app does not clear the whole inbox", {
    "toast.cleared": "done",
    "toast.nothingToClear": "done",
  }),
  ...onlyOn("web", "the app has push for its own phone only", {
    "push.toast.deviceRemoved": "done",
    "push.toast.testSent": "done",
  }),
});

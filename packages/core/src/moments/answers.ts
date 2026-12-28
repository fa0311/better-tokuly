import { answers, onlyOn } from "../answers";

/** What moments says (`../answers`). */
export const MOMENTS_ANSWERS = answers("moments", {
  "today.openTitle": { tone: "told", step: "today.take", staysMs: 120000 },
  "camera.posted": "done",
  "camera.locationFailed": "told",
  "library.saved": "done",
  "react.needSelfie": "told",
  "settings.saved": "done",
  "vlog.review.posted": "done",
  "vlog.review.locationFailed": "told",
  "vlog.dayVideo.failed": "failed",
  "vlog.review.failed": "failed",
  ...onlyOn(
    "app",
    "the app takes the pictures in a camera of its own, and the web says it on its camera",
    {
      "composer.captureFailed": "failed",
    },
  ),
  ...onlyOn("app", "the app keeps the pictures while it is away, over a new prompt too", {
    "camera.promptChangedTitle": { tone: "told", detail: "camera.promptChangedBody" },
  }),
});

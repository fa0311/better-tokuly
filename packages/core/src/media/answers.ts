import { answers, onlyOn } from "../answers";

/** What media says (`../answers`). */
export const MEDIA_ANSWERS = answers("media", {
  "add.wrongKind": "failed",
  "add.tooMany": "failed",
  "editor.exportFailed": "failed",
  "editor.cutout.magicNothing": "told",
  "editor.cutout.nothingLeft": "failed",
  ...onlyOn("web", "the app says it on the camera itself", {
    "camera.captureFailed": "failed",
  }),
  ...onlyOn("web", "it reads the length in the browser; the app has it from the phone", {
    "editor.trim.failed": "failed",
  }),
  ...onlyOn("app", "the web lets the video in and has it cut in its editor", {
    "add.tooLong": "failed",
  }),
  ...onlyOn("app", "the web stays on the video's page, which shows the new file", {
    "mobile:posts.doneVideoFile": "done",
  }),
  ...onlyOn("app", "the browser says itself what it saved", {
    "keep.saved": "done",
  }),
});

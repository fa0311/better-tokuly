import { answers, onlyOn } from "../answers";

/** What talking by voice says, whichever room it happens in (`../answers`). */
export const VOICE_ANSWERS = answers("voice", {
  "back.said": { tone: "told", step: "back.go", icon: "🎧", staysMs: 10_000 },
  ...onlyOn(
    "web",
    "it sends people to the browser's settings, and has its devices to choose from",
    { noMicrophone: "failed", noCamera: "failed", deviceFailed: "failed" },
  ),
  ...onlyOn("app", "it sends people to the phone's settings", {
    "mobile:voice.noMicrophone": "failed",
    "mobile:voice.noCamera": "failed",
  }),
  ...onlyOn("app", "the browser says itself why it shares no screen", {
    "mobile:voice.noScreen": "failed",
  }),
});

import { answers, onlyOn } from "../answers";

/**
 * What is said once something was put on the clipboard, whatever it was copied from: each app's
 * `copyAndSay` (`#/lib/clipboard`) copies and says one of them.
 */
export const COPY_ANSWERS = answers("common", {
  "actions.copied": "done",
  "actions.copyFailed": "failed",
  "engagement:share.copied": "done",
  "engagement:share.embedCopied": "done",
  "map:shares.createdCopied": "done",
  "live:secret.copied": "done",
  ...onlyOn("web", "the app's page of an emoji does not copy its code", {
    "emoji:detail.copied": "done",
  }),
  ...onlyOn("web", "the app hands it to the phone's share sheet", {
    "plans:poll.linkCopied": "done",
    "notes:recap.copied": "done",
    "federation:address.copied": "done",
  }),
});

/** What was copied, as `copyAndSay` is told. */
export type Copied = Exclude<keyof typeof COPY_ANSWERS.lines, "actions.copyFailed">;

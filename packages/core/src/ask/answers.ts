import { answers, onlyOn } from "../answers";

/** What ask says (`../answers`). */
export const ASK_ANSWERS = answers("ask", {
  "answer.saved": "done",
  "answer.done": "done",
  "inbox.toast.blocked": "done",
  "flames.purchase.boughtFor": "done",
  "flames.purchase.bought": "done",
  "polls.sent": { tone: "done", staysMs: 1800 },
  "polls.noOthers": "told",
  "prompts.page.closedToast": "done",
  "prompts.page.deletedToast": "done",
  "prompts.page.responseDeleted": "done",
  "prompts.page.responded": "done",
  "prompts.form.created": "done",
  "inbox.toast.released": "done",
  "inbox.toast.archived": "done",
  "inbox.toast.unarchived": "done",
  "inbox.toast.deleted": "done",
  "inbox.toast.answerDeleted": "done",
  "sent.withdrawn": "done",
  "settings.promptSaved": "done",
  "settings.unblocked": "done",
  "share.saved": "done",
  ...onlyOn(
    "web",
    "any file can be dropped or pasted there; the app's chooser offers pictures alone",
    {
      "askForm.imageOnly": "failed",
    },
  ),
  ...onlyOn("app", "the web draws the picture as the sheet opens, and says it in its place", {
    "share.imageFailed": "failed",
  }),
});

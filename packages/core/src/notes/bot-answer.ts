import { notes } from "@tokuly/api";

/**
 * What the card of Tokuly Bot's answer says under a note (`Note.botAnswer`), as keys of the `notes` texts;
 * `null` while it is the answer itself (`text`). What the asker alone is told, the server tells the asker alone.
 */
export function botAnswerSays(answer: notes.NoteBotAnswer) {
  switch (answer.state) {
    case notes.NoteAnswerState.ANSWERED:
      return null;
    case notes.NoteAnswerState.FAILED:
      return { line: "bot.failed", why: WHY[answer.failure] ?? null } as const;
    case notes.NoteAnswerState.REMOVED:
      return { line: "bot.removed", why: answer.canAskAgain ? "bot.why.changed" : null } as const;
    default:
      return { line: "bot.asked", why: null } as const;
  }
}

const WHY: Partial<
  Record<
    notes.NoteAnswerFailure,
    | "bot.why.limited"
    | "bot.why.unavailable"
    | "bot.why.refused"
    | "bot.why.notAllowed"
  >
> = {
  [notes.NoteAnswerFailure.LIMITED]: "bot.why.limited",
  [notes.NoteAnswerFailure.UNAVAILABLE]: "bot.why.unavailable",
  [notes.NoteAnswerFailure.REFUSED]: "bot.why.refused",
  [notes.NoteAnswerFailure.NOT_ALLOWED]: "bot.why.notAllowed",
};

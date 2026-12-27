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
    default:
      return { line: "bot.asked", why: null } as const;
  }
}

/**
 * Whether Tokuly Bot is asked again when more people come to see the note, which its author is told where they
 * change that: it answered, or is about to. One that failed stays as it is.
 */
export function isAskedAgain({ botAnswer }: Pick<notes.Note, "botAnswer">): boolean {
  return botAnswer !== undefined && botAnswer.state !== notes.NoteAnswerState.FAILED;
}

const WHY: Partial<
  Record<
    notes.NoteAnswerFailure,
    | "bot.why.limited"
    | "bot.why.limitedAnew"
    | "bot.why.unavailable"
    | "bot.why.refused"
    | "bot.why.notAllowed"
  >
> = {
  [notes.NoteAnswerFailure.LIMITED]: "bot.why.limited",
  [notes.NoteAnswerFailure.LIMITED_ANEW]: "bot.why.limitedAnew",
  [notes.NoteAnswerFailure.UNAVAILABLE]: "bot.why.unavailable",
  [notes.NoteAnswerFailure.REFUSED]: "bot.why.refused",
  [notes.NoteAnswerFailure.NOT_ALLOWED]: "bot.why.notAllowed",
};

/** A question on the screen (a `ConfirmDialog` of either app), as its yes needs it. */
export interface Question {
  /** Whether a yes was said already: a second tap can come before the screen is drawn again (a ref of the app). */
  said: { current: boolean };
  /** Its yes is on its way: it stays in its place, says so, and nothing else closes it. */
  busy(on: boolean): void;
  close(): void;
}

/** What a `send` resolves with when the server refused and the refusal was said: the question stays. */
export const REFUSED = Symbol("refused");

/** For the `.catch` of a `send`: says the refusal with `say`, and keeps the question (`REFUSED`). */
export const refusedBy =
  (say: (error: unknown) => unknown) =>
  (error: unknown): typeof REFUSED => {
    say(error);
    return REFUSED;
  };

/**
 * What a yes sends, by the one rule of every overlay whose answer is on its way (`docs/develop/ui.md`,
 * "Sheets, dialogs and menus"): the question stays, busy, until the server's answer is in. Done, it
 * closes; refused, it is still there, to be tried again or left. `send` says the refusal itself, then rejects
 * (a mutation's `mutateAsync`) or resolves with `REFUSED`; it is not told again here.
 */
export async function sendYes(question: Question, send: () => Promise<unknown>): Promise<void> {
  if (question.said.current) return;
  question.said.current = true;
  question.busy(true);
  const answer = await send().catch(() => REFUSED);
  question.said.current = false;
  question.busy(false);
  if (answer !== REFUSED) question.close();
}

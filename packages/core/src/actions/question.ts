/** A question on the screen (a `ConfirmDialog` of either app), as its yes needs it. */
export interface Question {
  /** Whether a yes was said already: a second tap can come before the screen is drawn again (a ref of the app). */
  said: { current: boolean };
  /** Its yes is on its way: it stays in its place, says so, and nothing else closes it. */
  busy(on: boolean): void;
  close(): void;
}

/**
 * What a yes sends, by the one rule of every overlay whose answer is on its way (`docs/develop/ui.md`,
 * "Sheets, dialogs and menus"): the question stays, busy, until the server's answer is in, then closes,
 * whichever answer it is. `send` says a refusal itself, on the page the person is back on; what it
 * rejects with is not told again here.
 */
export async function sendYes(question: Question, send: () => Promise<unknown>): Promise<void> {
  if (question.said.current) return;
  question.said.current = true;
  question.busy(true);
  try {
    await send();
  } catch {
    // Said by `send` (a mutation's `onError`).
  } finally {
    question.said.current = false;
    question.busy(false);
    question.close();
  }
}

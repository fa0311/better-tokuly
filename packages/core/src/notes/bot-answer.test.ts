import { create, notes } from "@tokuly/api";
import { expect, it } from "vitest";
import { botAnswerSays, isAskedAgain } from "./bot-answer";

const { NoteAnswerState: State, NoteAnswerFailure: Failure } = notes;
const says = (answer: Parameters<typeof create<typeof notes.NoteBotAnswerSchema>>[1]) =>
  botAnswerSays(create(notes.NoteBotAnswerSchema, answer));

it("says why it failed only where the server says it, and nothing beside an answer", () => {
  expect(says({ state: State.ASKED })).toEqual({ line: "bot.asked", why: null });
  expect(says({ state: State.ANSWERED, text: "うん" })).toBeNull();
  expect(says({ state: State.FAILED })).toEqual({ line: "bot.failed", why: null });
  expect(says({ state: State.FAILED, failure: Failure.LIMITED })?.why).toBe("bot.why.limited");
  expect(says({ state: State.FAILED, failure: Failure.LIMITED_ANEW })?.why).toBe(
    "bot.why.limitedAnew",
  );
  // A reason of a newer server.
  expect(says({ state: State.FAILED, failure: 99 as notes.NoteAnswerFailure })?.why).toBeNull();
});

it("is asked again for more people while it answers a note or is about to", () => {
  const asked = (state: notes.NoteAnswerState) =>
    isAskedAgain({ botAnswer: create(notes.NoteBotAnswerSchema, { state }) });
  expect([State.ASKED, State.ANSWERED, State.FAILED].map(asked)).toEqual([true, true, false]);
  expect(isAskedAgain({ botAnswer: undefined })).toBe(false);
});

import { create, notes } from "@tokuly/api";
import { expect, it } from "vitest";
import { botAnswerSays } from "./bot-answer";

const { NoteAnswerState: State, NoteAnswerFailure: Failure } = notes;
const says = (answer: Parameters<typeof create<typeof notes.NoteBotAnswerSchema>>[1]) =>
  botAnswerSays(create(notes.NoteBotAnswerSchema, answer));

it("says why it failed only where the server says it, and nothing beside an answer", () => {
  expect(says({ state: State.ASKED })).toEqual({ line: "bot.asked", why: null });
  expect(says({ state: State.ANSWERED, text: "うん" })).toBeNull();
  expect(says({ state: State.FAILED })).toEqual({ line: "bot.failed", why: null });
  expect(says({ state: State.FAILED, failure: Failure.LIMITED })?.why).toBe("bot.why.limited");
  // A reason of a newer server.
  expect(says({ state: State.FAILED, failure: 99 as notes.NoteAnswerFailure })?.why).toBeNull();
});

it("says that an answer was removed, and why to whoever can ask again", () => {
  expect(says({ state: State.REMOVED })).toEqual({ line: "bot.removed", why: null });
  expect(says({ state: State.REMOVED, canAskAgain: true })).toEqual({
    line: "bot.removed",
    why: "bot.why.changed",
  });
});

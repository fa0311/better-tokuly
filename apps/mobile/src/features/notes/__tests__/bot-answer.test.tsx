import { fireEvent, render, screen } from "@testing-library/react-native";
import { create, notes } from "@tokuly/api";
import { StyleSheet } from "react-native";
import "#/lib/i18n";
import { BotAnswer } from "../bot-answer";

const mockAskAgain = jest.fn();
jest.mock("../actions", () => ({ useAskBotAgain: () => mockAskAgain }));
jest.mock("#/components/identity", () => ({ UserFace: () => null, UserName: () => null }));

const { NoteAnswerState: State, NoteAnswerFailure: Failure } = notes;
type AnswerInit = Pick<notes.NoteBotAnswer, "state"> & {
  text?: string;
  failure?: notes.NoteAnswerFailure;
  notesLeftOut?: boolean;
  canAskAgain?: boolean;
};
const card = (answer: AnswerInit) => (
  <BotAnswer
    noteId="note"
    answer={create(notes.NoteBotAnswerSchema, {
      bot: { id: "bot", handle: "tokuly_bot", displayName: "Tokuly Bot", bot: true },
      ...answer,
    })}
  />
);
/** The heights the card fixes: of its words and of the line below them. */
const heights = () =>
  screen
    .getByTestId("note-bot-answer")
    .children.map((child) =>
      typeof child === "string" ? {} : StyleSheet.flatten(child.props.style),
    )
    .map((style) => (style as { height?: number })?.height)
    .filter(Boolean);
const tall = (height: number) =>
  fireEvent(screen.getByTestId("note-bot-answer-text"), "layout", {
    nativeEvent: { layout: { height } },
  });

it("has one height while it is asked, answered or failed, and grows at a tap alone", async () => {
  const { rerender } = await render(card({ state: State.ASKED }));
  expect(screen.getByText("答えを考えてるよ…")).toBeTruthy();
  const asked = heights();
  expect(asked).toHaveLength(1);
  await rerender(card({ state: State.FAILED }));
  expect(heights()).toEqual(asked);
  await rerender(card({ state: State.ANSWERED, text: "うん" }));
  await tall(22);
  expect(heights()).toEqual(asked);
  expect(screen.queryByTestId("note-bot-answer-more")).toBeNull();

  await tall(22 * 9 * 2);
  expect(heights()).toEqual(asked);
  await fireEvent.press(screen.getByTestId("note-bot-answer-more"));
  expect(heights()).toEqual([]);
  expect(screen.getByText("とじる")).toBeTruthy();
  // Other words were asked: folded again.
  await rerender(card({ state: State.ASKED }));
  expect(heights()).toEqual(asked);
});

it("tells the asker what the server tells them alone", async () => {
  const { rerender } = await render(card({ state: State.FAILED, failure: Failure.NOT_ALLOWED }));
  expect(screen.getByText("いまの設定だと、あなたには答えないよ")).toBeTruthy();
  expect(screen.getByTestId("note-bot-answer-settings")).toBeTruthy();
  await rerender(card({ state: State.FAILED }));
  expect(screen.getByText("答えられなかったよ")).toBeTruthy();
  expect(screen.queryByTestId("note-bot-answer-settings")).toBeNull();
  await rerender(card({ state: State.ANSWERED, text: "うん", notesLeftOut: true }));
  await fireEvent.press(screen.getByTestId("note-bot-answer-more"));
  expect(screen.getByText(/見せられないノートは/)).toBeTruthy();
});

it("offers to ask again where there is no answer, to whom the server lets, in the same place", async () => {
  const { rerender } = await render(card({ state: State.ANSWERED, text: "うん" }));
  const answered = heights();
  // Somebody else.
  await rerender(card({ state: State.REMOVED }));
  expect(screen.getByText("答えを消したよ")).toBeTruthy();
  expect(screen.queryByText(/ノートが変わった/)).toBeNull();
  expect(screen.queryByTestId("note-bot-answer-again")).toBeNull();
  expect(heights()).toEqual(answered);

  await rerender(card({ state: State.REMOVED, canAskAgain: true }));
  expect(screen.getByText("このノートか、上のノートが変わったから")).toBeTruthy();
  expect(heights()).toEqual(answered);
  await fireEvent.press(screen.getByTestId("note-bot-answer-again"));
  expect(mockAskAgain.mock.calls).toEqual([["note"]]);

  await rerender(card({ state: State.FAILED, failure: Failure.LIMITED, canAskAgain: true }));
  expect(screen.getByText(/ひとやすみ/)).toBeTruthy();
  expect(screen.getByTestId("note-bot-answer-again")).toBeTruthy();
  expect(heights()).toEqual(answered);
});

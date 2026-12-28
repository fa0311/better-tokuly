import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { create, fromDate, notes } from "@tokuly/api";
import type { ComponentProps } from "react";
import { testQueryClient } from "#/testing/query";
import { NotePoll } from "../poll";

const mockVote = jest.fn();
jest.mock("../actions", () => ({ useVote: () => mockVote }));

type PollInit = Parameters<typeof create<typeof notes.PollSchema>>[1];
function noteWith(poll: PollInit) {
  return create(notes.NoteSchema, {
    id: "n1",
    remote: { address: "@bob@m.example", url: "https://m.example/@bob/1" },
    poll: {
      choices: [
        { text: "いぬ", votes: 3n },
        { text: "ねこ", votes: 6n },
      ],
      resultsVisible: true,
      choicesVersion: "1",
      countedAt: fromDate(new Date()),
      ...poll,
    },
  });
}

function shown(poll: PollInit) {
  const note = noteWith(poll);
  return (
    <QueryClientProvider client={testQueryClient()}>
      <NotePoll note={note} poll={note.poll as ComponentProps<typeof NotePoll>["poll"]} />
    </QueryClientProvider>
  );
}

const show = (poll: PollInit) => render(shown(poll));

it("a poll of another server says where a vote goes, how old its counts are, and nothing of an end it has not", async () => {
  await show({});
  expect(screen.getByText("9票 · 受付中 · たった今の集計だよ")).toBeTruthy();
  expect(screen.getByText("投票は相手のサーバーに送られて、あとから変えられないよ")).toBeTruthy();
  await fireEvent.press(screen.getByText("ねこ"));
  expect(mockVote).toHaveBeenCalledWith(
    expect.objectContaining({ id: "n1" }),
    expect.objectContaining({ choicesVersion: "1" }),
    [1],
  );
});

it("a vote that did not arrive says so under the poll", async () => {
  await show({ myChoices: [0], voteUndelivered: true });
  expect(screen.getByTestId("poll-problem")).toHaveTextContent(
    "相手のサーバーに届かなくて、投票できなかったよ",
  );
  expect(screen.getByTestId("poll-choice-0")).toBeDisabled();
});

it("ticks go when the choices are others than were ticked", async () => {
  const { rerender } = await show({ multiple: true });
  await fireEvent.press(screen.getByText("ねこ"));
  expect(screen.getByRole("checkbox", { name: /^ねこ/ })).toBeChecked();
  const choices = [{ text: "いぬ" }, { text: "とり" }];
  await rerender(shown({ multiple: true, choices, choicesVersion: "2" }));
  for (const box of screen.getAllByRole("checkbox")) expect(box).not.toBeChecked();
  expect(screen.getByTestId("poll-vote")).toBeDisabled();
});

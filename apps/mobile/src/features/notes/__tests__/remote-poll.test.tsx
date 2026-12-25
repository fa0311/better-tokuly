import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { create, fromDate, notes } from "@tokuly/api";
import type { ComponentProps } from "react";
import { testQueryClient } from "#/testing/query";
import { NotePoll } from "../poll";

const mockVote = jest.fn();
jest.mock("../actions", () => ({ useVote: () => mockVote }));

type PollInit = Parameters<typeof create<typeof notes.PollSchema>>[1];
function show(poll: PollInit) {
  const note = create(notes.NoteSchema, {
    id: "n1",
    remote: { address: "@bob@m.example", url: "https://m.example/@bob/1" },
    poll: {
      choices: [
        { text: "いぬ", votes: 3n },
        { text: "ねこ", votes: 6n },
      ],
      resultsVisible: true,
      countedAt: fromDate(new Date()),
      ...poll,
    },
  });
  return render(
    <QueryClientProvider client={testQueryClient()}>
      <NotePoll note={note} poll={note.poll as ComponentProps<typeof NotePoll>["poll"]} />
    </QueryClientProvider>,
  );
}

it("a poll of another server says where a vote goes, how old its counts are, and nothing of an end it has not", async () => {
  await show({});
  expect(screen.getByText("9票 · たった今の集計だよ")).toBeTruthy();
  expect(screen.getByText("投票は相手のサーバーに送られて、あとから変えられないよ")).toBeTruthy();
  await fireEvent.press(screen.getByText("ねこ"));
  expect(mockVote).toHaveBeenCalledWith(expect.objectContaining({ id: "n1" }), [1]);
});

it("a vote that did not arrive says so under the poll", async () => {
  await show({ myChoices: [0], voteUndelivered: true });
  expect(screen.getByTestId("poll-undelivered")).toHaveTextContent(
    "相手のサーバーに届かなくて、投票できなかったよ",
  );
  expect(screen.queryByTestId("poll-choice-0")).toBeNull();
});

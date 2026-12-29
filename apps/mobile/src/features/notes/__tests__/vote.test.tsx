import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { create, notes } from "@tokuly/api";
import { notesKeys } from "@tokuly/core/notes";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { NotePoll } from "../poll";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("#/features/session/account", () => ({
  currentAccount: () => ({ userId: "me" }),
  isActive: () => true,
}));

const poll = (choicesVersion: string, ...choices: string[]) =>
  create(notes.PollSchema, {
    choices: choices.map((text) => ({ text })),
    choicesVersion,
    multiple: true,
  });

it("a poll whose choices changed is loaded again, and the vote is asked for anew", async () => {
  const [read, now] = [poll("1", "いぬ", "ねこ"), poll("2", "いぬ", "とり")];
  const service = {
    votePoll: jest
      .fn()
      .mockRejectedValue(
        new ConnectError("no", Code.FailedPrecondition, { "x-tokuly-error": "POLL_CHANGED" }),
      ),
    getPoll: jest.fn().mockResolvedValue({ poll: now }),
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  const note = create(notes.NoteSchema, { id: "n1", poll: read });
  const queryClient = testQueryClient();
  const key = [...notesKeys.all, "test"];
  queryClient.setQueryData(key, note);
  const shown = (shownPoll: notes.Poll) => (
    <QueryClientProvider client={queryClient}>
      <NotePoll note={note} poll={shownPoll} />
    </QueryClientProvider>
  );
  const { rerender } = await render(shown(read));
  await fireEvent.press(screen.getByText("ねこ"));
  await fireEvent.press(screen.getByTestId("poll-vote"));
  expect(service.votePoll).toHaveBeenCalledWith({
    noteId: "n1",
    choices: [1],
    choicesVersion: "1",
  });
  // The refusal, and nothing of a vote that was not taken.
  expect(jest.mocked(said).mock.calls).toEqual([["選択肢が変わったよ。もう一度えらんでね"]]);

  const cached = queryClient.getQueryData<notes.Note>(key);
  expect(cached?.poll).toEqual(now);
  await rerender(shown(now));
  expect(screen.getByRole("checkbox", { name: /^とり/ })).not.toBeChecked();
  expect(screen.getByTestId("poll-vote")).toBeDisabled();
});

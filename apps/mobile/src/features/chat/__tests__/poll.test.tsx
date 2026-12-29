import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { chat, common, create, fromDate } from "@tokuly/api";
import { chatKeys, readTimeline, timelineOf } from "@tokuly/core/chat";
import type { ComponentProps } from "react";
import { testQueryClient } from "#/testing/query";
import { MessagePoll } from "../poll";

const mockService = { votePoll: jest.fn(), closePoll: jest.fn(), getMessage: jest.fn() };
jest.mock("#/features/session/as-account", () => ({
  asAccount: (work: (account: unknown) => unknown) => work({ api: { service: () => mockService } }),
}));

const poll = (revision: number, votes: [number, number], myChoices: number[] = []) => ({
  choices: [
    { text: "海", votes: BigInt(votes[0]) },
    { text: "山", votes: BigInt(votes[1]) },
  ],
  voterCount: BigInt(votes[0] + votes[1]),
  revision,
  myChoices,
  endsAt: fromDate(new Date(Date.now() + 86_400_000)),
});
const message = create(chat.MessageSchema, {
  id: "m1",
  conversationId: "c1",
  seq: 1n,
  kind: chat.MessageKind.POLL,
  text: "どこ行く？",
  poll: poll(1, [1, 0]),
});

async function show(change: Partial<ComponentProps<typeof MessagePoll>> = {}) {
  const queryClient = testQueryClient();
  queryClient.setQueryData(
    chatKeys.timeline("c1"),
    timelineOf({
      messages: [message],
      olderCursor: "",
      newerCursor: "",
      hasOlder: false,
      hasNewer: false,
    }),
  );
  await render(
    <QueryClientProvider client={queryClient}>
      <MessagePoll
        message={message}
        poll={message.poll!}
        question={undefined}
        mayVote
        mayEnd={false}
        {...change}
      />
    </QueryClientProvider>,
  );
  return () => readTimeline(queryClient, "c1")?.messages[0]?.poll;
}

beforeEach(() => jest.clearAllMocks());

it("a tap votes once, and the answer is what the conversation then shows", async () => {
  let answer = (_: unknown) => {};
  mockService.votePoll.mockReturnValue(new Promise((resolve) => (answer = resolve)));
  const held = await show();
  await act(async () => {
    fireEvent.press(screen.getByTestId("poll-choice-1"));
    fireEvent.press(screen.getByTestId("poll-choice-1"));
  });
  expect(mockService.votePoll).toHaveBeenCalledTimes(1);
  expect(mockService.votePoll).toHaveBeenCalledWith({ messageId: "m1", choices: [1] });
  await act(async () => answer({ poll: poll(2, [1, 1], [1]) }));
  expect(held()).toMatchObject({ revision: 2, myChoices: [1] });
});

it("holding a choice opens the message's menu, also where no vote is taken", async () => {
  const onLongPress = jest.fn();
  await show({ mayVote: false, onLongPress });
  await fireEvent(screen.getByTestId("poll-choice-0"), "longPress");
  expect(onLongPress).toHaveBeenCalled();
  await fireEvent.press(screen.getByTestId("poll-choice-0"));
  expect(mockService.votePoll).not.toHaveBeenCalled();
});

it("is ended only by who may, and waits while its message is on its way", async () => {
  mockService.closePoll.mockResolvedValue({ poll: { ...poll(2, [1, 0]), closed: true } });
  const held = await show({ mayEnd: true });
  await fireEvent.press(screen.getByTestId("poll-end"));
  expect(held()?.closed).toBe(true);
  await screen.unmount();
  await show();
  expect(screen.queryByTestId("poll-end")).toBeNull();
  await screen.unmount();
  await show({ message: { ...message, id: "pending:1" }, mayEnd: true });
  expect(screen.getByTestId("poll-end")).toBeDisabled();
  expect(screen.getByTestId("poll-choice-0")).toBeDisabled();
});

it("a vote refused because the poll is over closes it, as the news of its end would", async () => {
  mockService.votePoll.mockRejectedValue(
    new ConnectError("no", Code.FailedPrecondition, { "x-tokuly-error": "POLL_CLOSED" }),
  );
  const over = create(chat.MessageSchema, {
    ...message,
    poll: create(common.PollSchema, { ...poll(2, [3, 1]), closed: true }),
  });
  mockService.getMessage.mockResolvedValue({ message: over });
  const held = await show();
  await fireEvent.press(screen.getByTestId("poll-choice-1"));
  expect(held()).toEqual(over.poll);
});

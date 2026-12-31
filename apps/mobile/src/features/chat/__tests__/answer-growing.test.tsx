import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { chat, create } from "@tokuly/api";
import { chatKeys, readTimeline, timelineOf } from "@tokuly/core/chat";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { person } from "#/testing/person";
import { testQueryClient } from "#/testing/query";
import { MessageBubble } from "../message-bubble";

const mockStop = jest.fn();
jest.mock("#/lib/api", () => ({
  api: () => ({ service: () => ({ stopBotAnswer: mockStop }) }),
  apiWith: jest.fn(),
  authClient: jest.fn(),
}));
jest.mock("#/features/session/account", () => ({
  ...jest.requireActual("#/features/session/account"),
  currentAccount: () => ({ sessionId: "main", userId: "me", api: {} }),
  isActive: () => true,
}));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

const answer = (answerState: chat.AnswerState, text = "https://example.com/a はね") =>
  create(chat.MessageSchema, {
    id: "a",
    conversationId: "c",
    seq: 2n,
    kind: chat.MessageKind.TEXT,
    text,
    answerState,
    answerRevision: 1,
    sender: person({ id: "bot", handle: "tokuly_bot", bot: true }),
    replyTo: { messageId: "q", sender: person({ id: "me", handle: "me" }), text: "なに？" },
    createdAt: { seconds: 1_798_156_800n, nanos: 0 },
  });

async function show(message: chat.Message, myId = "me") {
  const queryClient = testQueryClient();
  queryClient.setQueryData(
    chatKeys.timeline("c"),
    timelineOf({
      messages: [message],
      olderCursor: "",
      hasOlder: false,
      newerCursor: "",
      hasNewer: false,
    }),
  );
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={queryClient}>
        <MessageBubble
          message={message}
          myId={myId}
          first
          last={false}
          group={false}
          readers={0}
          menu={() => ({ id: "m", actions: [] })}
          onJump={() => {}}
          onReact={() => {}}
          onUnsent={() => {}}
        />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  return queryClient;
}

const { WRITING, STOPPED, INTERRUPTED } = chat.AnswerState;

beforeEach(() => {
  mockStop.mockReset();
});

test("whoever asked stops an answer that is being written, once", async () => {
  mockStop.mockResolvedValue({ message: answer(STOPPED, "やっほ") });
  const queryClient = await show(answer(WRITING));
  await fireEvent.press(screen.getByTestId("stop-answer"));
  await fireEvent.press(screen.getByTestId("stop-answer"));
  expect(mockStop).toHaveBeenCalledTimes(1);
  expect(mockStop).toHaveBeenCalledWith({ messageId: "a" });
  await waitFor(() =>
    expect(readTimeline(queryClient, "c")?.messages[0]?.answerState).toBe(STOPPED),
  );
});

test("the others see that it is being written, and stop nothing", async () => {
  await show(answer(WRITING), "somebody");
  expect(screen.getByTestId("answer-writing")).toHaveAccessibleName("書いてるよ");
  expect(screen.queryByTestId("stop-answer")).toBeNull();
});

test.each([
  [STOPPED, "とめた"],
  [INTERRUPTED, "途中まで"],
])("one that is not whole says so over its time (%s)", async (state, words) => {
  await show(answer(state));
  expect(screen.getByTestId("answer-cut-short")).toHaveTextContent(words);
  expect(screen.getByText(/^\d+:\d\d/, { includeHiddenElements: false })).toBeTruthy();
  expect(screen.queryByTestId("stop-answer")).toBeNull();
});

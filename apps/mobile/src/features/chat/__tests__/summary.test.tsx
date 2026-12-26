import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, chat, create } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { answerNextConfirm } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { SummaryButton, useSummary } from "../summary";

const mockSummarize = jest.fn();
const mockSettings = jest.fn();
const mockEnable = jest.fn();
jest.mock("#/lib/api", () => ({
  api: () => ({
    service: () => ({
      summarizeUnread: mockSummarize,
      getAssistSettings: async () => ({ settings: mockSettings() }),
      setBotEnabled: mockEnable,
    }),
  }),
  apiWith: jest.fn(),
  authClient: jest.fn(),
}));
jest.mock("#/features/session/account", () => ({
  ...jest.requireActual<object>("#/features/session/account"),
  currentAccount: () => ({ sessionId: "main", userId: "me", api: {} }),
  isActive: () => true,
}));

const settings = (botRecipientAgreed = true, bot = true) =>
  create(chat.AssistSettingsSchema, {
    bot: bot ? { id: "bot", handle: "tokuly_bot", bot: true } : undefined,
    botEnabled: true,
    botRecipientAgreed,
    recipient: { provider: chat.AiProvider.ANTHROPIC, name: "Anthropic" },
  });

const group = create(chat.ConversationSchema, {
  id: "g",
  kind: chat.ConversationKind.GROUP,
  viewer: { requestState: chat.RequestState.ACCEPTED },
});

const part = (text: string, messagesLeftOut = false) =>
  create(chat.SummarizeUnreadResponseSchema, { text, messagesLeftOut });

/** A summary whose first words are `words`, and which goes on until it is stopped or `ends`. */
function writes(words: string, ends?: ConnectError | "whole", leftOut = false) {
  mockSummarize.mockImplementationOnce(async function* (_: unknown, { signal }) {
    yield part(words, leftOut);
    if (ends === "whole") return;
    if (ends) throw ends;
    await new Promise((_resolve, reject) => {
      signal.addEventListener("abort", () => reject(new Error("aborted")));
    });
  });
}

function Screen({ count }: { count: number }) {
  const { ask, sheet } = useSummary(group, { after: 7n, count });
  return (
    <>
      {ask && <SummaryButton onPress={ask} />}
      {sheet}
    </>
  );
}

async function show(count = 20) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <Screen count={count} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  mockSettings.mockReturnValue(settings());
});

test("a summary is asked for from where one had read, and stopping keeps what was written", async () => {
  writes("・10時に駅", undefined, true);
  await show();
  await fireEvent.press(await screen.findByTestId("summarize-unread"));
  await waitFor(() => expect(screen.getByTestId("summary-text")).toHaveTextContent("・10時に駅"));
  expect(mockSummarize.mock.calls[0][0]).toEqual({ conversationId: "g", afterSeq: 7n });
  expect(screen.getByTestId("summary-state")).toHaveTextContent("読んでるよ…");
  expect(screen.getByTestId("summary-left-out")).toBeTruthy();
  await fireEvent.press(screen.getByTestId("summary-stop"));
  expect(screen.getByTestId("summary-state")).toHaveTextContent("とめたよ");
  expect(screen.getByTestId("summary-text")).toHaveTextContent("・10時に駅");
  expect(mockSummarize.mock.calls[0][1].signal.aborted).toBe(true);
});

test("one that failed is tried again, and closing the sheet ends one", async () => {
  const failed = new ConnectError("no", Code.Unavailable, { "x-tokuly-error": "AI_UNAVAILABLE" });
  writes("", failed);
  await show();
  await fireEvent.press(await screen.findByTestId("summarize-unread"));
  writes("・10時に駅", "whole");
  await fireEvent.press(await screen.findByTestId("summary-again"));
  await waitFor(() => expect(screen.getByTestId("summary-text")).toHaveTextContent("・10時に駅"));
  await waitFor(() => expect(screen.getByTestId("summary-close")).toBeTruthy());
  await fireEvent.press(screen.getByTestId("summary-close"));
  writes("・もういちど");
  await fireEvent.press(screen.getByTestId("summarize-unread"));
  await waitFor(() => expect(mockSummarize).toHaveBeenCalledTimes(3));
  expect(screen.queryByText("・10時に駅")).toBeNull();
});

test("over the limit there is nothing to try again", async () => {
  writes("", new ConnectError("no", Code.ResourceExhausted, { "x-tokuly-error": "SUMMARY_LIMIT" }));
  await show();
  await fireEvent.press(await screen.findByTestId("summarize-unread"));
  await waitFor(() => expect(screen.getByTestId("summary-close")).toBeTruthy());
  expect(screen.queryByTestId("summary-again")).toBeNull();
});

test("nothing is read before the person agreed to who receives it", async () => {
  mockSettings.mockReturnValue(settings(false));
  mockEnable.mockResolvedValue({ settings: settings() });
  await show();
  await fireEvent.press(await screen.findByTestId("summarize-unread"));
  await answerNextConfirm(false);
  expect(mockSummarize).not.toHaveBeenCalled();
  writes("・10時に駅", "whole");
  await fireEvent.press(screen.getByTestId("summarize-unread"));
  await answerNextConfirm(true);
  await waitFor(() => expect(mockSummarize).toHaveBeenCalledTimes(1));
});

test("it is not offered after a few messages, nor without the bot", async () => {
  await show(19);
  await waitFor(() => expect(mockSettings).toHaveBeenCalled());
  expect(screen.queryByTestId("summarize-unread")).toBeNull();
  await screen.unmount();
  mockSettings.mockClear().mockReturnValue(settings(true, false));
  await show();
  await waitFor(() => expect(mockSettings).toHaveBeenCalled());
  expect(screen.queryByTestId("summarize-unread")).toBeNull();
});

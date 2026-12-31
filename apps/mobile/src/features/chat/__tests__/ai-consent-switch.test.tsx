import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { chat, create } from "@tokuly/api";
import type { ReactElement } from "react";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { AiLeftOutBanner, AiMessageConsentSwitch } from "../ai-consent-switch";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({
  ...jest.requireActual<object>("#/features/session/account"),
  currentAccount: () => ({ sessionId: "main", userId: "u1", api: {} }),
  isActive: () => true,
}));

/** What the account answered, and the requests made. */
let answer: boolean | undefined;
let asked: unknown[];

const settings = () =>
  create(chat.AssistSettingsSchema, {
    allowMessageUse: answer === true,
    messageUseAnswered: answer !== undefined,
  });
const conversation = (askAiMessageUse: boolean) =>
  create(chat.ConversationSchema, { id: "c1", viewer: { askAiMessageUse } });

beforeEach(() => {
  answer = undefined;
  asked = [];
  jest.mocked(api).mockReturnValue({
    service: () => ({
      getAssistSettings: async () => ({ settings: settings() }),
      setAiMessageConsent: async (request: { allow: boolean }) => {
        asked.push(request);
        answer = request.allow;
        return { settings: settings() };
      },
      putOffAiMessageQuestion: async (request: unknown) => {
        asked.push(request);
        return {};
      },
    }),
  } as never);
});

const show = (children: ReactElement) =>
  render(<QueryClientProvider client={testQueryClient()}>{children}</QueryClientProvider>);
const press = async (id: string) => {
  const button = await screen.findByTestId(id);
  await act(async () => void fireEvent.press(button));
};

it("asks until there is an answer, and is a switch from then on", async () => {
  await show(<AiMessageConsentSwitch />);
  await press("ai-message-use-yes");
  await waitFor(() => expect(screen.getByTestId("privacy-ai-messages").props.value).toBe(true));
  expect(screen.queryByTestId("ai-message-use")).toBeNull();
  expect(asked).toEqual([{ allow: true, wording: 6 }]);
});

it("asks in a conversation where messages were left out, and not after an answer", async () => {
  await show(<AiLeftOutBanner conversation={conversation(true)} room={0} />);
  // One line until it is tapped; closing the question answers nothing and leaves the line.
  expect(screen.queryByTestId("ai-left-out-no")).toBeNull();
  await press("ai-left-out");
  await press("sheet-outside");
  expect(asked).toEqual([]);
  await press("ai-left-out");
  await press("ai-left-out-no");
  await waitFor(() => expect(screen.queryByTestId("ai-left-out")).toBeNull());
  expect(screen.queryByTestId("ai-left-out-no")).toBeNull();
  expect(asked).toEqual([{ allow: false, wording: 6 }]);
});

it("says 'not now' for that conversation without answering", async () => {
  await show(<AiLeftOutBanner conversation={conversation(true)} room={0} />);
  await press("ai-left-out");
  await press("ai-left-out-notNow");
  await waitFor(() => expect(asked).toEqual([{ conversationId: "c1" }]));
  expect(answer).toBeUndefined();
});

import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, chat, create } from "@tokuly/api";
import { answerConfirm, pendingConfirms, resetConfirms } from "#/components/confirm";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { BotInstructionsSection } from "../bot-instructions";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({
  ...jest.requireActual<object>("#/features/session/account"),
  currentAccount: () => ({ sessionId: "main", userId: "u1", api: {} }),
  isActive: () => true,
}));

/** What the conversation asks of the bot, the person's answer about AI services, and what was saved. */
let now: { text: string; revision: bigint };
let answer: boolean | undefined;
let saved: { text: string; revision: bigint }[];

const settings = () =>
  create(chat.AssistSettingsSchema, {
    allowMessageUse: answer === true,
    messageUseAnswered: answer !== undefined,
  });
const instructions = () => create(chat.BotInstructionsSchema, now);

beforeEach(() => {
  resetConfirms();
  now = { text: "敬語なしで", revision: 1n };
  answer = undefined;
  saved = [];
  jest.mocked(api).mockReturnValue({
    service: () => ({
      getAssistSettings: async () => ({ settings: settings() }),
      setAiMessageConsent: async (request: { allow: boolean }) => {
        answer = request.allow;
        return { settings: settings() };
      },
      getBotInstructions: async () => ({ instructions: instructions() }),
      setBotInstructions: async (request: { text: string; revision: bigint }) => {
        if (request.revision !== now.revision)
          throw new ConnectError("changed", Code.FailedPrecondition, {
            "x-tokuly-error": "BOT_INSTRUCTIONS_CHANGED",
          });
        saved.push({ text: request.text, revision: request.revision });
        now = { text: request.text, revision: now.revision + 1n };
        return { instructions: instructions() };
      },
    }),
  } as never);
});

const show = (kind: chat.ConversationKind, botMember = true) =>
  render(
    <QueryClientProvider client={testQueryClient()}>
      <BotInstructionsSection
        conversation={create(chat.ConversationSchema, { id: "c1", kind, botMember })}
      />
    </QueryClientProvider>,
  );
const press = async (id: string) => {
  const button = await screen.findByTestId(id);
  await act(async () => void fireEvent.press(button));
};
const write = async (text: string) => {
  const field = await screen.findByTestId("bot-instructions-text");
  await act(async () => void fireEvent.changeText(field, text));
};

it("is there only where the bot is", async () => {
  await show(chat.ConversationKind.GROUP, false);
  expect(screen.queryByTestId("info-bot-instructions")).toBeNull();
});

it("asks in a group first whether an AI may read what the person writes", async () => {
  await show(chat.ConversationKind.GROUP);
  await press("info-bot-instructions");
  await write("短めに");
  await press("bot-instructions-save");
  expect(saved).toEqual([]);
  await press("ai-message-use-yes");
  await waitFor(() => expect(answer).toBe(true));
  // The server has the answer before the screen does.
  await waitFor(() => expect(screen.getByTestId("bot-instructions-save")).toBeEnabled());
  await press("bot-instructions-save");
  await waitFor(() => expect(saved).toEqual([{ text: "短めに", revision: 1n }]));
});

it("shows what somebody else saved meanwhile and keeps what the person wrote", async () => {
  await show(chat.ConversationKind.DIRECT);
  await press("info-bot-instructions");
  await write("短めに");
  expect(screen.queryByTestId("ai-message-use-yes")).toBeNull();
  now = { text: "関西弁で", revision: 2n };
  await press("bot-instructions-save");
  await waitFor(() => expect(pendingConfirms()[0]?.description).toBe("関西弁で"));
  expect(screen.getByTestId("bot-instructions-text").props.value).toBe("短めに");
  await act(async () => answerConfirm(true));
  await waitFor(() => expect(saved).toEqual([{ text: "短めに", revision: 2n }]));
});

it("says at once when the text is too long, and does not send it", async () => {
  await show(chat.ConversationKind.DIRECT);
  await press("info-bot-instructions");
  await write("あ".repeat(1001));
  expect(screen.getByRole("alert")).toHaveTextContent(/1000/);
  await press("bot-instructions-save");
  expect(saved).toEqual([]);
});

it("writes over what somebody else saved once that was seen, not before", async () => {
  await show(chat.ConversationKind.DIRECT);
  await press("info-bot-instructions");
  await write("短めに");
  now = { text: "関西弁で", revision: 2n };
  await press("bot-instructions-save");
  await waitFor(() => expect(pendingConfirms()).toHaveLength(1));
  await act(async () => answerConfirm(false));
  await waitFor(() => expect(screen.getByTestId("bot-instructions-save")).toBeEnabled());
  expect(saved).toEqual([]);
  await press("bot-instructions-save");
  await waitFor(() => expect(saved).toEqual([{ text: "短めに", revision: 2n }]));
});

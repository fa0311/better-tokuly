import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { chat, create } from "@tokuly/api";
import { router } from "expo-router";
import { api } from "#/lib/api";
import { firstChange } from "#/testing/leaving";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { AiSettingsScreen } from "../ai-settings-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  usePreventRemove: jest.requireActual("#/testing/leaving").usePreventRemove,
}));
jest.mock("#/features/session/account", () => ({
  ...jest.requireActual<object>("#/features/session/account"),
  currentAccount: () => ({ sessionId: "main", userId: "u1", api: {} }),
  isActive: () => true,
}));

const { ANTHROPIC, OPENAI } = chat.AiProvider;
let settings: chat.AssistSettings;
let asked: string[];
let refuse: boolean;

beforeEach(() => {
  asked = [];
  refuse = false;
  settings = create(chat.AssistSettingsSchema, {
    providers: [
      {
        provider: ANTHROPIC,
        recipient: "Anthropic",
        model: "m-a",
        isDefault: true,
        usable: true,
        acceptsOwnKey: true,
      },
      { provider: OPENAI, recipient: "OpenAI", model: "m-o", acceptsOwnKey: true },
    ],
    recipient: { provider: ANTHROPIC, name: "Anthropic" },
    bot: { id: "bot", handle: "tokuly_bot", displayName: "Tokuly Bot", bot: true },
    botEnabled: false,
  });
  const change =
    (name: string, next: (input: never) => Partial<chat.AssistSettings>) =>
    async (input: never) => {
      asked.push(name);
      if (refuse) throw new Error("no");
      settings = { ...settings, ...next(input) };
      return { settings };
    };
  jest.mocked(api).mockReturnValue({
    service: () => ({
      getAssistSettings: async () => {
        if (refuse) throw new Error("no");
        return { settings };
      },
      chooseAssistProvider: change(
        "choose",
        ({ provider, off }: { provider: chat.AiProvider; off: boolean }) => ({
          chosenProvider: provider,
          off,
          recipient: off
            ? undefined
            : create(chat.AssistRecipientSchema, {
                provider: provider || ANTHROPIC,
                name: provider === OPENAI ? "OpenAI" : "Anthropic",
              }),
        }),
      ),
      setBotEnabled: change(
        "bot",
        (request: { enabled: boolean; agreedRecipient?: chat.AssistRecipient }) => ({
          botEnabled: request.enabled,
          botRecipientAgreed: request.agreedRecipient?.name === settings.recipient?.name,
        }),
      ),
      setBotToolAllowed: change(
        "plans",
        ({ tool, allowed }: { tool: chat.BotTool; allowed: boolean }) => ({
          botToolsAllowed: allowed
            ? [...settings.botToolsAllowed, tool]
            : settings.botToolsAllowed.filter((one) => one !== tool),
        }),
      ),
      setOwnApiKey: change(
        "key",
        ({ provider, apiKey }: { provider: chat.AiProvider; apiKey: string }) => ({
          ownKeys: [create(chat.OwnApiKeySchema, { provider, last4: apiKey.slice(-4) })],
        }),
      ),
      removeOwnApiKey: change("remove", () => ({ ownKeys: [] })),
      openBotConversation: async () => ({
        conversation: create(chat.ConversationSchema, { id: "c-bot" }),
      }),
    }),
  } as never);
});

const show = () =>
  render(
    <QueryClientProvider
      client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <AiSettingsScreen />
    </QueryClientProvider>,
  );
const press = (id: string) => act(async () => void fireEvent.press(screen.getByTestId(id)));
const write = async (id: string, text: string) => {
  const field = await screen.findByTestId(id);
  await act(async () => void fireEvent.changeText(field, text));
};
const flip = (id: string, value: boolean) =>
  act(async () => void fireEvent(screen.getByTestId(id), "valueChange", value));

it("always says who receives the text, whatever is chosen", async () => {
  await show();
  expect(await screen.findByTestId("ai-recipient")).toHaveTextContent(/Anthropic/);
  await press("ai-provider-OPENAI");
  await waitFor(() => expect(screen.getByTestId("ai-recipient")).toHaveTextContent(/OpenAI/));
  await flip("ai-off", true);
  await waitFor(() =>
    expect(screen.getByTestId("ai-recipient")).not.toHaveTextContent(/OpenAI|Anthropic/),
  );
  // Off, no provider can be chosen; the choice made before is kept.
  await press("ai-provider-ANTHROPIC");
  expect(asked).toEqual(["choose", "choose"]);
  expect(settings.chosenProvider).toBe(OPENAI);
});

it("keeps an own key out of sight: the field empties and the last four characters are shown", async () => {
  await show();
  await screen.findByTestId("own-key-ANTHROPIC");
  await firstChange(() => write("own-key-ANTHROPIC", " sk-test-abcd "));
  expect(screen.getByTestId("own-key-ANTHROPIC").props.secureTextEntry).toBe(true);
  await press("own-key-ANTHROPIC-save");
  await screen.findByText(/abcd/);
  expect(screen.getByTestId("own-key-ANTHROPIC").props.value).toBe("");
  await press("own-key-ANTHROPIC-remove");
  await waitFor(() => expect(screen.queryByText(/abcd/)).toBeNull());
});

it("keeps what was typed when the server refuses the key", async () => {
  await show();
  await write("own-key-OPENAI", "sk-test-bad");
  refuse = true;
  await press("own-key-OPENAI-save");
  await waitFor(() => expect(said).toHaveBeenCalled());
  expect(screen.getByTestId("own-key-OPENAI").props.value).toBe("sk-test-bad");
});

it("sends no key that cannot be one, and says so under it", async () => {
  await show();
  await write("own-key-OPENAI", "sk-bad");
  await press("own-key-OPENAI-save");
  expect(await screen.findByText(/APIキーの形がちがうみたい/)).toBeOnTheScreen();
  expect(asked).toEqual([]);
});

it("lets the bot look at plans and the timetable and be talked to only while it is on", async () => {
  await show();
  await screen.findByTestId("ai-bot");
  expect(screen.getByTestId("ai-bot-plans").props.disabled).toBe(true);
  await flip("ai-bot", true);
  await answerNextConfirm(true);
  await waitFor(() => expect(screen.getByTestId("ai-bot-plans").props.disabled).toBe(false));
  await flip("ai-bot-plans", true);
  await waitFor(() => expect(settings.botToolsAllowed).toEqual([chat.BotTool.PLANS]));
  // Each thing is a leave of its own.
  expect(screen.getByTestId("ai-bot-timetable").props.value).toBe(false);
  await flip("ai-bot-timetable", true);
  await flip("ai-bot-plans", false);
  await waitFor(() => expect(settings.botToolsAllowed).toEqual([chat.BotTool.TIMETABLE]));
  await press("ai-bot-talk");
  await waitFor(() =>
    expect(router.push).toHaveBeenCalledWith({ pathname: "/chat/[id]", params: { id: "c-bot" } }),
  );
});

it("asks who may receive what the bot is asked, for a switch that was on before too", async () => {
  settings = { ...settings, botEnabled: true };
  await show();
  await screen.findByTestId("ai-bot-confirm");
  await press("ai-bot-confirm");
  await answerNextConfirm(false);
  expect(asked).toEqual([]);
  await waitFor(() => expect(screen.getByTestId("ai-bot-confirm")).toBeEnabled());
  await press("ai-bot-confirm");
  await answerNextConfirm(true);
  await waitFor(() => expect(screen.queryByTestId("ai-bot-confirm")).toBeNull());
  expect(asked).toEqual(["bot"]);
  // Another recipient is asked about again.
  await press("ai-provider-OPENAI");
  settings = { ...settings, botRecipientAgreed: false };
  await waitFor(() => expect(asked).toEqual(["bot", "choose"]));
});

it("says when the server offers no AI, and when the settings could not be read", async () => {
  settings = create(chat.AssistSettingsSchema, {});
  const view = await show();
  expect(await screen.findByText("🤖")).toBeTruthy();
  await view.unmount();
  refuse = true;
  await show();
  expect(await screen.findByTestId("ai-settings-failed")).toBeTruthy();
});

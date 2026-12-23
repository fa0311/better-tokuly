import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { chat, common, create } from "@tokuly/api";
import { router } from "expo-router";
import { api } from "#/lib/api";
import { answerNextConfirm } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { BotMentionHint, BotOffBanner, TalkToBotCard } from "../bot";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { replace: jest.fn(), push: jest.fn() } }));
jest.mock("#/features/session/account", () => ({
  ...jest.requireActual<object>("#/features/session/account"),
  currentAccount: () => ({ sessionId: "main", userId: "u1", api: {} }),
  isActive: () => true,
}));

const BOT = { id: "bot", handle: "tokuly_bot", displayName: "Tokuly Bot", bot: true };

/**
 * A server with the bot, whose switch for the viewer is `enabled`, and who agreed to its recipient
 * (`agreed`, as whoever has it on unless said otherwise); records what was asked.
 */
function server(options: { bot: boolean; enabled: boolean; off?: boolean; agreed?: boolean }) {
  const asked: string[] = [];
  let enabled = options.enabled;
  let agreed = options.agreed ?? options.enabled;
  const settings = () =>
    create(chat.AssistSettingsSchema, {
      bot: options.bot ? BOT : undefined,
      botEnabled: enabled,
      botRecipientAgreed: agreed && !options.off,
      recipient: options.off
        ? undefined
        : { provider: chat.AiProvider.ANTHROPIC, name: "Anthropic" },
    });
  jest.mocked(api).mockReturnValue({
    service: () => ({
      getAssistSettings: async () => {
        asked.push("getAssistSettings");
        return { settings: settings() };
      },
      setBotEnabled: async (request: {
        enabled: boolean;
        agreedRecipient?: chat.AssistRecipient;
      }) => {
        asked.push(`setBotEnabled:${request.enabled}:${request.agreedRecipient?.name}`);
        enabled = request.enabled;
        agreed = request.agreedRecipient !== undefined;
        return { settings: settings() };
      },
      openBotConversation: async () => {
        asked.push("openBotConversation");
        return { conversation: create(chat.ConversationSchema, { id: "c-bot" }) };
      },
    }),
  } as never);
  return asked;
}

async function show() {
  await render(
    <QueryClientProvider client={testQueryClient()}>
      <TalkToBotCard />
    </QueryClientProvider>,
  );
}

describe("TalkToBotCard", () => {
  it("opens the conversation with the bot", async () => {
    const asked = server({ bot: true, enabled: true });
    await show();
    fireEvent.press(await screen.findByTestId("talk-to-bot"));
    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith({
        pathname: "/chat/[id]",
        params: { id: "c-bot" },
      }),
    );
    expect(asked).toEqual(["getAssistSettings", "openBotConversation"]);
    expect(screen.queryByTestId("bot-enabled")).toBeNull();
  });

  it("asks who may receive it before it opens, and opens nothing without a yes", async () => {
    const asked = server({ bot: true, enabled: true, agreed: false });
    await show();
    fireEvent.press(await screen.findByTestId("talk-to-bot"));
    await answerNextConfirm(false);
    expect(asked).toEqual(["getAssistSettings", "getAssistSettings"]);
    await waitFor(() => expect(screen.getByTestId("talk-to-bot")).toBeEnabled());
    fireEvent.press(screen.getByTestId("talk-to-bot"));
    await answerNextConfirm(true);
    await waitFor(() => expect(asked.at(-1)).toBe("openBotConversation"));
    expect(asked).toContain("setBotEnabled:true:Anthropic");
  });

  it("offers the switch while the bot is off, and opens nothing until then", async () => {
    const asked = server({ bot: true, enabled: false });
    await show();
    fireEvent.press(await screen.findByTestId("talk-to-bot"));
    fireEvent(screen.getByTestId("bot-enabled"), "valueChange", true);
    await answerNextConfirm(true);
    await waitFor(() => expect(screen.queryByTestId("bot-enabled")).toBeNull());
    expect(asked).toEqual([
      "getAssistSettings",
      "getAssistSettings",
      "setBotEnabled:true:Anthropic",
    ]);
  });

  it("shows nothing where the bot does not work", async () => {
    const asked = server({ bot: false, enabled: true });
    await show();
    await waitFor(() => expect(asked).toEqual(["getAssistSettings"]));
    expect(screen.queryByTestId("talk-to-bot")).toBeNull();
  });
});

describe("BotMentionHint", () => {
  async function hint(text: string) {
    await render(
      <QueryClientProvider client={testQueryClient()}>
        <BotMentionHint text={text} />
      </QueryClientProvider>,
    );
  }

  it("tells the writer only, while they mention a bot that will not answer them", async () => {
    const asked = server({ bot: true, enabled: false });
    await hint("@tokuly_bot 集合何時？");
    fireEvent.press(await screen.findByTestId("bot-mention-turn-on"));
    await answerNextConfirm(true);
    await waitFor(() => expect(screen.queryByTestId("bot-mention-hint")).toBeNull());
    expect(asked).toEqual([
      "getAssistSettings",
      "getAssistSettings",
      "setBotEnabled:true:Anthropic",
    ]);
  });

  it("says nothing without a mention, or when the bot answers", async () => {
    const asked = server({ bot: true, enabled: false });
    await hint("集合何時？");
    await waitFor(() => expect(asked).toEqual(["getAssistSettings"]));
    expect(screen.queryByTestId("bot-mention-hint")).toBeNull();
    server({ bot: true, enabled: true });
    await hint("@tokuly_bot やっほー");
    expect(screen.queryByTestId("bot-mention-hint")).toBeNull();
  });

  it("asks a writer who never agreed to who receives it", async () => {
    const asked = server({ bot: true, enabled: true, agreed: false });
    await hint("@tokuly_bot やっほー");
    fireEvent.press(await screen.findByTestId("bot-mention-turn-on"));
    await answerNextConfirm(true);
    await waitFor(() => expect(screen.queryByTestId("bot-mention-hint")).toBeNull());
    expect(asked.at(-1)).toBe("setBotEnabled:true:Anthropic");
  });

  it("leads to the AI settings when the assistant itself is off", async () => {
    server({ bot: true, enabled: true, off: true });
    await hint("@tokuly_bot やっほー");
    fireEvent.press(await screen.findByTestId("bot-mention-settings"));
    expect(router.push).toHaveBeenCalledWith("/settings/chat-ai");
  });
});

describe("BotOffBanner", () => {
  async function banner(peerId: string) {
    await render(
      <QueryClientProvider client={testQueryClient()}>
        <BotOffBanner peer={create(common.UserSummarySchema, { id: peerId })} />
      </QueryClientProvider>,
    );
  }

  it("offers the switch in the bot's own conversation, and only there", async () => {
    const asked = server({ bot: true, enabled: false });
    await banner("u2");
    await waitFor(() => expect(asked).toHaveLength(1));
    expect(screen.queryByTestId("bot-off")).toBeNull();
    await banner("bot");
    fireEvent.press(await screen.findByTestId("bot-off-turn-on"));
    await answerNextConfirm(true);
    await waitFor(() => expect(screen.queryByTestId("bot-off")).toBeNull());
    expect(asked).toContain("setBotEnabled:true:Anthropic");
  });

  it("asks there while who receives it was not agreed to", async () => {
    const asked = server({ bot: true, enabled: true, agreed: false });
    await banner("bot");
    fireEvent.press(await screen.findByTestId("bot-off-turn-on"));
    await answerNextConfirm(true);
    await waitFor(() => expect(screen.queryByTestId("bot-off")).toBeNull());
    expect(asked).toContain("setBotEnabled:true:Anthropic");
  });
});

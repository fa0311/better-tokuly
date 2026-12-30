// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Code, ConnectError, chat, common, create } from "@tokuly/api";
import type { ReactNode } from "react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BotMentionHint, BotOffBanner, TalkToBotRow } from "./bot";

/** Where the server sends what the bot is asked, what the account agreed to there, and what was asked for. */
let route: string;
let agreed: string | undefined;
let asked: string[];

vi.mock("./api", () => ({
  chatKeys: {
    assistSettings: ["settings"],
    capabilities: ["capabilities"],
    conversation: (id: string) => ["conversation", id],
  },
  conversationClient: vi.fn(),
  assistClient: () => ({
    getAssistSettings: async () => ({ settings: settings() }),
    setBotEnabled: async ({ agreedRecipient }: { agreedRecipient?: chat.AssistRecipient }) => {
      if (agreedRecipient?.name !== route)
        throw new ConnectError("", Code.FailedPrecondition, {
          "x-tokuly-error": "AI_RECIPIENT_NOT_AGREED",
        });
      agreed = route;
      asked.push(`agreed:${route}`);
      return { settings: settings() };
    },
    openBotConversation: async () => {
      asked.push("open");
      return { conversation: create(chat.ConversationSchema, { id: "c-bot" }) };
    },
  }),
}));
vi.mock("./conversations", () => ({ putConversation: vi.fn() }));
vi.mock("#/lib/api", () => ({ api: vi.fn() }));
vi.mock("#/lib/i18n", () => ({ default: { t: (key: string) => key } }));
vi.mock("#/lib/use-translation", () => ({
  useTranslation: () => ({
    t: (key: string, values?: { recipient?: string }) => values?.recipient ?? key,
    i18n: { language: "ja" },
  }),
}));
vi.mock("#/components/identity", () => ({ BotMark: () => null }));
vi.mock("#/components/ui/avatar", () => ({ Avatar: () => null }));
vi.mock("#/components/ui/confirm", () => ({
  ConfirmDialog: (props: {
    open: boolean;
    description: string;
    send(): Promise<unknown>;
    onOpenChange(open: boolean): void;
  }) =>
    props.open && (
      <div data-testid="question">
        <p>{props.description}</p>
        <button
          type="button"
          data-testid="yes"
          onClick={() => {
            const close = () => props.onOpenChange(false);
            void props.send().then(close, close);
          }}
        />
        <button type="button" data-testid="no" onClick={() => props.onOpenChange(false)} />
      </div>
    ),
}));

const settings = () =>
  create(chat.AssistSettingsSchema, {
    bot: { id: "bot", handle: "tokuly_bot", displayName: "Tokuly Bot", bot: true },
    botEnabled: true,
    recipient: { provider: chat.AiProvider.ANTHROPIC, name: route },
    botRecipientAgreed: agreed === route,
  });

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
let root: Root;
let host: HTMLDivElement;

beforeEach(() => {
  route = "Anthropic";
  agreed = undefined;
  asked = [];
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

const find = (id: string) => host.querySelector<HTMLElement>(`[data-testid="${id}"]`);
const settle = () => act(async () => void (await new Promise((done) => setTimeout(done, 20))));
const press = async (element: HTMLElement | null | undefined) => {
  await act(async () => element?.click());
  await settle();
};
const show = async (children: ReactNode) => {
  await act(async () =>
    root.render(<QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>),
  );
  await settle();
};

it("asks who may receive it before the bot's conversation opens, and opens nothing after a no", async () => {
  const onOpen = vi.fn();
  await show(<TalkToBotRow onOpen={onOpen} />);
  await press(find("talk-to-bot"));
  expect(find("question")?.textContent).toContain("Anthropic");
  await press(find("no"));
  expect(asked).toEqual([]);

  // The operator moves the provider while the question is open: asked again, for the new one.
  await press(find("talk-to-bot"));
  route = "xn--y8j6b9ett.xn--w8j2f.com";
  await press(find("yes"));
  expect(find("question")?.textContent).toContain("とくりー.ゆき.com");
  expect(asked).toEqual([]);
  await press(find("yes"));
  expect(asked).toEqual(["agreed:xn--y8j6b9ett.xn--w8j2f.com", "open"]);
  expect(onOpen).toHaveBeenCalledWith("c-bot");

  // Agreed to: not asked again.
  await press(find("talk-to-bot"));
  expect(find("question")).toBeNull();
  expect(asked.at(-1)).toBe("open");
});

it("asks where the bot would stay silent: its conversation, and a mention in a group", async () => {
  const bot = create(common.UserSummarySchema, { id: "bot" });
  for (const [place, id] of [
    [<BotOffBanner key="banner" peer={bot} />, "bot-off"],
    [<BotMentionHint key="hint" text="@tokuly_bot ねえ" />, "bot-mention-hint"],
  ] as const) {
    agreed = undefined;
    await show(place);
    await press(find(id)?.querySelector("button"));
    await press(find("yes"));
    expect(agreed).toBe("Anthropic");
    expect(find(id)).toBeNull();
  }
});

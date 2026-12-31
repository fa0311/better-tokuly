// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { chat, create } from "@tokuly/api";
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AiLeftOutBanner, AiMessageConsentSwitch } from "./ai-consent-switch";

/** What the account answered, and the requests made. */
let answer: boolean | undefined;
let asked: unknown[];

vi.mock("./api", async () => ({
  chatKeys: (await import("@tokuly/core/chat")).chatKeys,
  assistClient: () => ({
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
}));
vi.mock("#/lib/api", () => ({ api: vi.fn() }));
vi.mock("#/lib/i18n", () => ({
  default: { t: (key: string) => key },
  namespacesOf: () => [],
}));
vi.mock("#/components/ui/dialog", () => ({
  Dialog: (props: { open: boolean; children: ReactNode; footer: ReactNode }) =>
    props.open && (
      <div data-testid="question">
        {props.children}
        {props.footer}
      </div>
    ),
}));
vi.mock("#/lib/use-translation", () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: "ja" } }),
}));

const settings = () =>
  create(chat.AssistSettingsSchema, {
    allowMessageUse: answer === true,
    messageUseAnswered: answer !== undefined,
  });
const conversation = (askAiMessageUse: boolean) =>
  create(chat.ConversationSchema, { id: "c1", viewer: { askAiMessageUse } });

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
let root: Root;
let host: HTMLDivElement;
let client: QueryClient;

beforeEach(() => {
  answer = undefined;
  asked = [];
  client = new QueryClient();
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
const press = async (label: string) => {
  const button = [...host.querySelectorAll("button")].find((each) => each.textContent === label);
  if (!button) throw new Error(`no button ${label}`);
  await act(async () => button.click());
  await settle();
};
const show = async (children: ReactNode) => {
  await act(async () =>
    root.render(<QueryClientProvider client={client}>{children}</QueryClientProvider>),
  );
  await settle();
};

it("asks until there is an answer, and is a switch from then on", async () => {
  await show(<AiMessageConsentSwitch />);
  expect(find("ai-message-use")?.textContent).toContain("aiConsent.question");
  expect(host.querySelector('[role="switch"]')).toBeNull();
  await press("aiConsent.yes");
  expect(asked).toEqual([{ allow: true, wording: 6 }]);
  expect(find("ai-message-use")).toBeNull();
  expect(host.querySelector('[role="switch"]')?.getAttribute("aria-checked")).toBe("true");
});

it("asks in a conversation only where the server says so, and not after an answer", async () => {
  await show(<AiLeftOutBanner conversation={conversation(false)} room={0} />);
  expect(find("ai-left-out")).toBeNull();
  await show(<AiLeftOutBanner conversation={conversation(true)} room={0} />);
  expect(find("question")).toBeNull();
  await press("aiConsent.leftOutShort");
  expect(find("question")?.textContent).toContain("aiConsent.question");
  // Answered on another device meanwhile: the line goes, the open question stays.
  await show(<AiLeftOutBanner conversation={conversation(false)} room={0} />);
  expect(find("ai-left-out")).toBeNull();
  expect(find("question")).not.toBeNull();
  await show(<AiLeftOutBanner conversation={conversation(true)} room={0} />);
  await press("aiConsent.no");
  expect(asked).toEqual([{ allow: false, wording: 6 }]);
  expect(find("ai-left-out")).toBeNull();
  expect(find("question")).toBeNull();
});

it("says 'not now' for that conversation without answering", async () => {
  await show(<AiLeftOutBanner conversation={conversation(true)} room={0} />);
  await press("aiConsent.leftOutShort");
  await press("aiConsent.notNow");
  expect(find("question")).toBeNull();
  expect(asked).toEqual([{ conversationId: "c1" }]);
  expect(answer).toBeUndefined();
});

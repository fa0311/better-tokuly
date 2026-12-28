// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Code, ConnectError, chat, create } from "@tokuly/api";
import type { ReactNode } from "react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { type ComposerField, useComposerField } from "#/components/message";
import { useSessionStore } from "#/stores/session";
import {
  AssistConsent,
  SuggestedReplies,
  TranslationBlock,
  useAssistant,
  useToggleTranslation,
} from "./assist";
import { forgetAssist } from "./assist-agreement";

const { ANTHROPIC, OPENAI } = chat.AiProvider;
type Agreed = { agreedRecipient?: chat.AssistRecipient };

/** Where the server sends the text now, and what reached that provider. */
let route: { provider: chat.AiProvider; name: string };
let sent: string[];

function receive(what: string, { agreedRecipient: agreed }: Agreed) {
  if (agreed?.provider !== route.provider || agreed.name !== route.name)
    throw new ConnectError("not agreed", Code.FailedPrecondition, {
      "x-tokuly-error": "AI_RECIPIENT_NOT_AGREED",
    });
  sent.push(`${what}:${route.name}`);
}

vi.mock("./api", () => ({
  chatKeys: { assistSettings: ["settings"], capabilities: ["capabilities"] },
  assistClient: () => ({
    getAssistSettings: async () => ({
      settings: create(chat.AssistSettingsSchema, { recipient: route }),
    }),
    rewriteDraft: async (request: Agreed) => {
      receive("rewrite", request);
      return { text: "ほな" };
    },
    suggestReplies: async (request: Agreed) => {
      receive("suggest", request);
      return { replies: ["いいね"], messagesLeftOut: false };
    },
    translateMessage: async (request: Agreed) => {
      receive("translate", request);
      return { text: "5時に駅で", sourceLanguage: "en" };
    },
  }),
}));
vi.mock("#/lib/i18n", () => ({
  default: { t: (key: string) => key },
  namespacesOf: () => [],
}));
vi.mock("#/lib/use-translation", () => ({
  useTranslation: () => ({
    t: (key: string, values?: { recipient?: string }) => values?.recipient ?? key,
    i18n: { language: "ja" },
  }),
}));
vi.mock("#/components/ui/confirm", () => ({
  ConfirmDialog: (props: {
    open: boolean;
    description: string;
    onConfirm(): void;
    onOpenChange(open: boolean): void;
  }) =>
    props.open && (
      <div data-testid="question">
        <p>{props.description}</p>
        <button type="button" data-testid="yes" onClick={props.onConfirm} />
        <button type="button" data-testid="no" onClick={() => props.onOpenChange(false)} />
      </div>
    ),
}));
vi.mock("#/components/ui/menu", () => ({
  MenuAt: ({ open, actions }: { open: boolean; actions: { onSelect(): void }[] }) =>
    open && <button type="button" data-testid="tone" onClick={() => actions[0]?.onSelect()} />,
}));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root;
let host: HTMLDivElement;
let client: QueryClient;

const signIn = (id: string) =>
  useSessionStore.setState({ state: { status: "signedIn", me: { user: { id } } } as never });

beforeEach(() => {
  signIn("u1");
  route = { provider: ANTHROPIC, name: "Anthropic" };
  sent = [];
  window.localStorage.clear();
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  client = new QueryClient();
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

const find = (id: string) => host.querySelector<HTMLElement>(`[data-testid="${id}"]`);
const settle = () => act(async () => void (await new Promise((done) => setTimeout(done, 20))));
const press = async (id: string) => {
  await act(async () => find(id)?.click());
  await settle();
};
const show = async (children: ReactNode) => {
  await act(async () =>
    root.render(
      <QueryClientProvider client={client}>
        {children}
        <AssistConsent />
      </QueryClientProvider>,
    ),
  );
  await settle();
};

let field: ComposerField;
function Assistant({ conversationId, draft }: { conversationId: string; draft: string }) {
  field = useComposerField({ initial: draft });
  const { add, node } = useAssistant({ conversationId, field, lastSeq: 1n, suggests: true });
  return (
    <>
      <button type="button" data-testid="assist" onClick={() => add.onSelect()} />
      {node}
    </>
  );
}
const composer = (conversationId: string, draft: string) => (
  <>
    <SuggestedReplies conversationId={conversationId} onPick={() => {}} />
    <Assistant conversationId={conversationId} draft={draft} />
  </>
);
/** Opens the tones and takes the first. */
const rewrite = async () => {
  await press("assist");
  await press("tone");
};

it("asks before the first use, and asks again when the server's recipient is another one", async () => {
  await show(composer("c1", "5時に"));
  await rewrite();
  expect(find("question")?.textContent).toContain("Anthropic");
  expect(sent).toEqual([]);
  await press("no");
  expect(sent).toEqual([]);
  await rewrite();
  await press("yes");
  expect(sent).toEqual(["rewrite:Anthropic"]);
  expect(field.text).toBe("ほな");

  // The operator, or another device, changes it while this tab is open.
  route = { provider: OPENAI, name: "OpenAI" };
  await rewrite();
  expect(find("question")?.textContent).toContain("OpenAI");
  expect(sent).toHaveLength(1);
  await press("yes");
  expect(sent).toEqual(["rewrite:Anthropic", "rewrite:OpenAI"]);
  await rewrite();
  expect(find("question")).toBeNull();
  expect(sent).toHaveLength(3);
});

it("opens the reply ideas only once they may be asked for", async () => {
  await show(composer("c2", ""));
  await press("assist");
  expect(find("suggested-replies")).toBeNull();
  await press("yes");
  expect(find("suggested-replies")?.textContent).toContain("いいね");
  expect(sent).toEqual(["suggest:Anthropic"]);
});

function Message({ text }: { text: string }) {
  const toggle = useToggleTranslation();
  const message = create(chat.MessageSchema, { id: "m1", text });
  return (
    <>
      <button type="button" data-testid="translate" onClick={() => toggle(message)} />
      <TranslationBlock message={message} tone="other" />
    </>
  );
}

it("sends an edited message again only to an agreed recipient, and the next tap asks", async () => {
  await show(<Message text="At five" />);
  await press("translate");
  await press("yes");
  expect(find("translation")?.textContent).toContain("5時に駅で");
  await show(<Message text="At six" />);
  expect(sent).toEqual(["translate:Anthropic", "translate:Anthropic"]);

  route = { provider: ANTHROPIC, name: "xn--y8j6b9ett.xn--w8j2f.com" };
  await show(<Message text="At seven" />);
  expect(find("translation")).toBeNull();
  expect(find("question")).toBeNull();
  expect(sent).toHaveLength(2);

  await press("translate");
  expect(find("question")?.textContent).toContain("とくりー.ゆき.com");
  expect(find("translation")).toBeNull();
  await press("yes");
  expect(find("translation")?.textContent).toContain("5時に駅で");
  expect(sent.at(-1)).toBe("translate:xn--y8j6b9ett.xn--w8j2f.com");
});

it("asks each account of the browser itself", async () => {
  await show(composer("c3", "5時に"));
  await rewrite();
  await press("yes");
  expect(sent).toHaveLength(1);
  signIn("u2");
  await rewrite();
  expect(find("question")).not.toBeNull();
  expect(sent).toHaveLength(1);
  await press("no");
  signIn("u1");
  await rewrite();
  expect(sent).toHaveLength(2);
});

it("sends and keeps nothing when another account took over before the answer", async () => {
  await show(composer("c4", "5時に"));
  await rewrite();
  signIn("u2");
  await press("yes");
  expect(sent).toEqual([]);
  expect(window.localStorage).toHaveLength(0);
});

it("leaves no question and no shown translation to the next account after a sign-out", async () => {
  await show(<Message text="At eight" />);
  await press("translate");
  await press("yes");
  expect(find("translation")).not.toBeNull();
  await act(async () => forgetAssist());
  expect(find("translation")).toBeNull();
  route = { provider: OPENAI, name: "OpenAI" };
  await show(<Message text="At nine" />);
  await press("translate");
  expect(find("question")).not.toBeNull();
  await act(async () => forgetAssist());
  await settle();
  expect(find("question")).toBeNull();
  expect(sent).toHaveLength(1);
});

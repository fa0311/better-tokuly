import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, chat, create } from "@tokuly/api";
import { withAgreementTo } from "@tokuly/core/chat";
import { useState } from "react";
import { Pressable, TextInput } from "react-native";
import { toast } from "#/components/toast";
import { rememberSession, writeKeptAgreements } from "#/features/session/kept";
import { api } from "#/lib/api";
import { files } from "#/testing/files";
import { answerNextConfirm, pendingConfirms, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { TranslationBlock, useAssistant, useTranslate } from "../assist";

let mockSession = "main";
let mockActive = true;
jest.mock("expo-file-system", () => require("#/testing/files").fileSystem);
jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({
  ...jest.requireActual<object>("#/features/session/account"),
  currentAccount: () => ({ sessionId: mockSession, userId: "u1", api: {} }),
  isActive: () => mockActive,
}));

/** What reached the server's provider, and how often the settings were read. */
let sent: string[];
let reads: number;
let recipient: string;
let provider: chat.AiProvider;
let suggestions: { replies: string[]; messagesLeftOut: boolean };
let rewritten: () => Promise<{ text: string }>;

beforeEach(() => {
  files.clear();
  sent = [];
  reads = 0;
  recipient = "Anthropic";
  provider = chat.AiProvider.ANTHROPIC;
  suggestions = { replies: ["いいね", "あとでね"], messagesLeftOut: false };
  rewritten = async () => ({ text: "ほな5時に駅でな" });
  signIn("main");
  mockActive = true;
  jest.mocked(api).mockReturnValue({
    service: () => ({
      getAssistSettings: async () => {
        reads++;
        return {
          settings: create(chat.AssistSettingsSchema, {
            recipient: provider ? { provider, name: recipient } : undefined,
          }),
        };
      },
      rewriteDraft: async ({
        text,
        tone,
        agreedRecipient,
      }: Agreed & { text: string; tone: chat.RewriteTone }) => {
        ensureAgreed(agreedRecipient);
        sent.push(`rewrite:${chat.RewriteTone[tone]}:${text}`);
        return rewritten();
      },
      suggestReplies: async ({
        conversationId,
        agreedRecipient,
      }: Agreed & { conversationId: string }) => {
        ensureAgreed(agreedRecipient);
        sent.push(`suggest:${conversationId}`);
        return create(chat.SuggestRepliesResponseSchema, suggestions);
      },
      translateMessage: async ({ messageId, agreedRecipient }: Agreed & { messageId: string }) => {
        ensureAgreed(agreedRecipient);
        sent.push(`translate:${messageId}`);
        return create(chat.TranslateMessageResponseSchema, {
          text: "5時に駅で",
          sourceLanguage: "en",
        });
      },
    }),
  } as never);
});

type Agreed = { agreedRecipient?: chat.AssistRecipient };

/** The server's own check: its route is the one that was agreed to. */
function ensureAgreed(agreed: chat.AssistRecipient | undefined) {
  if (agreed?.provider !== provider || agreed.name !== recipient)
    throw new ConnectError("not agreed", Code.FailedPrecondition, {
      "x-tokuly-error": "AI_RECIPIENT_NOT_AGREED",
    });
}

function signIn(sessionId: string) {
  mockSession = sessionId;
  rememberSession({ status: "signedIn", sessionId, me: { user: { id: "u1" } } } as never);
}

/** A field with the assistant, as the composer has it. */
function Field() {
  const [text, setText] = useState("");
  const [field, setField] = useState("draft");
  const assistant = useAssistant({ conversationId: "c1", field, text, onText: setText });
  return (
    <>
      <TextInput testID="field" value={text} onChangeText={setText} />
      <Pressable testID="assist" onPress={assistant.action.onPress} />
      <Pressable testID="other-field" onPress={() => setField("m1")} />
      {assistant.ideas}
      {assistant.node}
    </>
  );
}

const show = () =>
  render(
    <QueryClientProvider client={testQueryClient()}>
      <Field />
    </QueryClientProvider>,
  );
const press = (id: string) => act(async () => void fireEvent.press(screen.getByTestId(id)));
const type = (text: string) =>
  act(async () => void fireEvent.changeText(screen.getByTestId("field"), text));
const field = () => screen.getByTestId("field").props.value;
const rewriteAs = async (label: string) => {
  await press("assist");
  const tone = await screen.findByText(label);
  await act(async () => void fireEvent.press(tone));
};

describe("the agreement before anything is sent", () => {
  it("names who receives the text, and sends nothing until the person agrees", async () => {
    await show();
    await press("assist");
    await waitFor(() => expect(pendingConfirms()).toHaveLength(1));
    expect(pendingConfirms()[0]?.description).toContain("Anthropic");
    expect(sent).toEqual([]);
    await answerNextConfirm(false);
    expect(sent).toEqual([]);

    // Asked again: no is not remembered; yes is.
    await press("assist");
    await answerNextConfirm(true);
    await waitFor(() => expect(sent).toEqual(["suggest:c1"]));
    await press("assist-ideas-close");
    await press("assist");
    await waitFor(() => expect(sent).toHaveLength(2));
    expect(pendingConfirms()).toHaveLength(0);
    // Read for the two questions, not for each use.
    expect(reads).toBe(2);
  });

  it("is asked again for another recipient and for another account of the phone", async () => {
    const first = await show();
    await press("assist");
    await answerNextConfirm(true);
    await waitFor(() => expect(sent).toHaveLength(1));
    // The operator pointed the same provider elsewhere since.
    recipient = "xn--y8j6b9ett.xn--w8j2f.com";
    await press("assist");
    await waitFor(() => expect(pendingConfirms()).toHaveLength(1));
    expect(pendingConfirms()[0]?.description).toContain("とくりー.ゆき.com");
    await answerNextConfirm(false);
    await first.unmount();

    recipient = "Anthropic";
    signIn("second");
    await show();
    await press("assist");
    await waitFor(() => expect(pendingConfirms()).toHaveLength(1));
    await answerNextConfirm(false);
    expect(sent).toHaveLength(1);
  });

  it("sends nothing when nothing would receive it, and says so", async () => {
    provider = chat.AiProvider.UNSPECIFIED;
    await show();
    await press("assist");
    await waitFor(() => expect(said).toHaveBeenCalled());
    expect(pendingConfirms()).toHaveLength(0);
    expect(sent).toEqual([]);
  });

  it("sends nothing once another account took over while it was asked", async () => {
    await show();
    await press("assist");
    await waitFor(() => expect(pendingConfirms()).toHaveLength(1));
    mockActive = false;
    await answerNextConfirm(true);
    expect(sent).toEqual([]);
  });
});

describe("the composer's assistant", () => {
  it("rewrites what is typed in the chosen tone, and undo brings it back", async () => {
    await show();
    await type("5時に駅で");
    await rewriteAs("関西弁で");
    await answerNextConfirm(true);
    await waitFor(() => expect(field()).toBe("ほな5時に駅でな"));
    expect(sent).toEqual(["rewrite:KANSAI:5時に駅で"]);
    const options = jest.mocked(toast.success).mock.calls.at(-1)?.[1] as unknown as {
      action: { onClick(): void };
    };
    await act(async () => options.action.onClick());
    expect(field()).toBe("5時に駅で");
  });

  it("leaves alone what was typed, or opened, while the answer was on its way", async () => {
    let answer = (_: { text: string }) => {};
    rewritten = () =>
      new Promise((resolve) => {
        answer = resolve;
      });
    await show();
    await type("5時に");
    await rewriteAs("関西弁で");
    await answerNextConfirm(true);
    await waitFor(() => expect(sent).toHaveLength(1));
    await type("5時に駅で");
    await act(async () => answer({ text: "ほな5時に" }));
    expect(field()).toBe("5時に駅で");

    await rewriteAs("関西弁で");
    await waitFor(() => expect(sent).toHaveLength(2));
    await press("other-field");
    await act(async () => answer({ text: "ほな5時に駅でな" }));
    expect(field()).toBe("5時に駅で");
  });

  it("puts a reply idea in the field, after what was typed meanwhile", async () => {
    await show();
    await press("assist");
    await answerNextConfirm(true);
    await screen.findByText("いいね");
    await type("おっけー");
    await press("assist-idea-0");
    expect(field()).toBe("おっけー いいね");
    expect(screen.queryByTestId("assist-ideas")).toBeNull();
  });

  it("says when messages were left out because their author does not allow it", async () => {
    suggestions = { replies: [], messagesLeftOut: true };
    await show();
    await press("assist");
    await answerNextConfirm(true);
    expect(await screen.findByText(/OKしてない人のメッセージ/)).toBeTruthy();
  });
});

/** The message sheet's 翻訳する. */
function Tap({ onShow }: { onShow(on: boolean): void }) {
  const translate = useTranslate((_, on) => onShow(on));
  const message = create(chat.MessageSchema, { id: "m1", text: "At five" });
  return <Pressable testID="translate" onPress={() => void translate(message)} />;
}

describe("a translation", () => {
  const block = (text: string, onHide: () => void) => (
    <TranslationBlock message={create(chat.MessageSchema, { id: "m1", text })} onHide={onHide} />
  );
  const agreeTo = (name: string) =>
    writeKeptAgreements(
      "main",
      withAgreementTo(null, create(chat.AssistRecipientSchema, { provider, name })),
    );

  it("stands under the bubble, naming a language the app knows", async () => {
    agreeTo("Anthropic");
    const onHide = jest.fn();
    await render(
      <QueryClientProvider client={testQueryClient()}>
        {block("At five, station", onHide)}
      </QueryClientProvider>,
    );
    expect(await screen.findByText("5時に駅で")).toBeTruthy();
    expect(screen.getByText(/English/)).toBeTruthy();
    await press("translation-hide");
    expect(onHide).toHaveBeenCalled();
  });

  it("is not sent again by itself to a recipient nobody agreed to", async () => {
    agreeTo("Anthropic");
    const onHide = jest.fn();
    const client = testQueryClient();
    const shown = await render(
      <QueryClientProvider client={client}>{block("At five", onHide)}</QueryClientProvider>,
    );
    await screen.findByText("5時に駅で");
    expect(sent).toEqual(["translate:m1"]);
    // The provider points elsewhere by the time the message is edited.
    recipient = "proxy.example";
    await shown.rerender(
      <QueryClientProvider client={client}>{block("At six", onHide)}</QueryClientProvider>,
    );
    await waitFor(() => expect(onHide).toHaveBeenCalled());
    expect(sent).toEqual(["translate:m1"]);
  });

  it("asks when the tap finds another recipient, and is sent only after a yes", async () => {
    agreeTo("Anthropic");
    recipient = "proxy.example";
    const shown: boolean[] = [];
    await render(
      <QueryClientProvider client={testQueryClient()}>
        <Tap onShow={(on) => shown.push(on)} />
      </QueryClientProvider>,
    );
    await press("translate");
    await waitFor(() => expect(pendingConfirms()).toHaveLength(1));
    expect(pendingConfirms()[0]?.description).toContain("proxy.example");
    expect(shown.at(-1)).toBe(false);
    await answerNextConfirm(false);
    expect(sent).toEqual([]);
    expect(shown.at(-1)).toBe(false);

    await press("translate");
    await answerNextConfirm(true);
    await waitFor(() => expect(sent).toEqual(["translate:m1"]));
    expect(shown.at(-1)).toBe(true);
  });
});

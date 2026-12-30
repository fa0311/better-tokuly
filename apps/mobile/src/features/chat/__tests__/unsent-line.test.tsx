import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { common, create } from "@tokuly/api";
import type { PendingState } from "@tokuly/core/chat";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { person } from "#/testing/person";
import { testQueryClient } from "#/testing/query";
import { MessageBubble } from "../message-bubble";
import { type Outgoing, previewMessage } from "../outbox";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

const me = person({ id: "me", handle: "me" });
const onUnsent = jest.fn();
const file = (kind: "image" | "audio" | "file") => ({
  kind,
  uri: `file:///${kind}`,
  name: kind,
  type: "application/octet-stream",
});

async function show(what: Partial<Outgoing>) {
  onUnsent.mockClear();
  const item = {
    clientId: "k1",
    conversationId: "c1",
    createdAt: Date.now(),
    text: "",
    files: [],
    status: "sending",
    progress: 0,
    ...what,
  } as unknown as Outgoing;
  const {
    message,
    state,
  }: { message: ReturnType<typeof previewMessage>["message"]; state: PendingState } =
    previewMessage(item, me);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <MessageBubble
          message={message}
          pending={state}
          myId="me"
          first
          last
          group={false}
          readers={0}
          menu={() => ({ id: "m", actions: [] })}
          onJump={() => {}}
          onReact={() => {}}
          onUnsent={onUnsent}
        />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

const kinds: [string, Partial<Outgoing>][] = [
  ["words", { text: "やっほー" }],
  ["a picture", { files: [file("image")] }],
  ["a file", { files: [file("file")] }],
  ["a voice message", { files: [file("audio")] }],
  ["a stamp", { stamp: create(common.StampRefSchema, { id: "s1", name: "わーい" }) }],
  ["a secret talk's words", { text: "ないしょ", secret: true }],
];

test.each(kinds)("%s that failed says so, why, and what can be done", async (_, what) => {
  await show({ ...what, status: "failed", error: "つながらないよ" });
  expect(screen.getByTestId("message-failed")).toHaveTextContent(
    /送信できなかったよ: つながらないよ/,
  );
  await fireEvent.press(screen.getByText("もう一度送る"));
  await fireEvent.press(screen.getByText("やめる"));
  expect(onUnsent.mock.calls).toEqual([["retry"], ["discard"]]);
});

test.each(kinds)("%s that waits offers the same", async (_, what) => {
  await show({ ...what, waiting: true });
  expect(screen.getByTestId("message-waiting")).toBeOnTheScreen();
  expect(screen.getByText("もう一度送る")).toBeOnTheScreen();
  expect(screen.getByText("やめる")).toBeOnTheScreen();
});

import { onlineManager, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react-native";
import { chat, create } from "@tokuly/api";
import { chatKeys } from "@tokuly/core/chat";
import type { ReactNode } from "react";
import { rememberSession } from "#/features/session/kept";
import { files } from "#/testing/files";
import { person } from "#/testing/person";
import { testQueryClient } from "#/testing/query";
import { clearOutbox, send, useOutbox, useOutboxResend } from "../outbox";

/** The server takes a message and answers with it. */
const mockSend = jest.fn(async (request: Record<string, unknown>) => ({
  message: create(chat.MessageSchema, {
    id: "m1",
    conversationId: String(request.conversationId),
    clientId: String(request.clientId),
    seq: 1n,
    text: String(request.text),
  }),
}));
const mockAccount = {
  sessionId: "main",
  userId: "u1",
  api: { service: () => ({ sendMessage: mockSend }) },
};

jest.mock("expo-file-system", () => require("#/testing/files").fileSystem);
jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/lib/realtime", () => ({ realtime: () => ({ sendTyping: jest.fn() }) }));
jest.mock("#/features/media/upload", () => ({ newUpload: jest.fn(), uploadFile: jest.fn() }));
const mockSecretSend = jest.fn();
jest.mock("../secret/talk", () => ({
  secretTalks: { send: (...args: unknown[]) => mockSecretSend(...args) },
}));
jest.mock("expo-crypto", () => ({ randomUUID: () => "client-1" }));
jest.mock("../data", () => ({
  messageClient: () => ({ sendMessage: jest.fn() }),
  chatSync: { pager: { catchUp: jest.fn(async () => {}) } },
  fetchConversation: jest.fn(async () => {}),
}));
jest.mock("#/features/session/account", () => ({
  currentAccount: () => mockAccount,
  isActive: () => true,
}));

const settled = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));
const keptFile = () => [...files.entries()].find(([path]) => path.endsWith(".main.outbox"))?.[1];

/** The signed-in screens come up: what the device kept of the outbox is put back and sent. */
async function start() {
  const queryClient = testQueryClient();
  const hook = await renderHook(() => useOutboxResend(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });
  await settled();
  return { queryClient, ...hook };
}

/** The app is closed: its screens go, and so does everything in memory. */
async function close(running: { unmount(): unknown }) {
  await running.unmount();
  clearOutbox();
}

beforeEach(() => {
  jest.clearAllMocks();
  files.clear();
  clearOutbox();
  onlineManager.setOnline(true);
  rememberSession({ status: "signedIn", sessionId: "main", me: { user: { id: "u1" } } } as never);
});

describe("text on its way when the app closes", () => {
  it("is sent when the app runs again, with the same idempotency key", async () => {
    const first = await start();
    onlineManager.setOnline(false);
    mockSend.mockRejectedValueOnce(new TypeError("Network request failed"));
    send(first.queryClient, "c1", { text: "トンネルの中！" });
    await settled();
    expect(keptFile()).toContain("トンネルの中！");
    await close(first);
    // Emptying the outbox for whoever comes next is not forgetting what was kept.
    expect(keptFile()).toContain("トンネルの中！");

    onlineManager.setOnline(true);
    await start();
    expect(mockSend).toHaveBeenCalledTimes(2);
    expect(mockSend.mock.calls[1]?.[0]).toMatchObject({
      conversationId: "c1",
      clientId: "client-1",
      text: "トンネルの中！",
    });
    // The server has it: nothing is left on the device.
    expect(useOutbox.getState().items.c1).toEqual([]);
    expect(keptFile()).toBeUndefined();
  });

  it("waits for the person when it is older than an hour", async () => {
    const first = await start();
    onlineManager.setOnline(false);
    mockSend.mockRejectedValueOnce(new TypeError("Network request failed"));
    const now = jest.spyOn(Date, "now").mockReturnValue(Date.now() - 2 * 60 * 60 * 1000);
    send(first.queryClient, "c1", { text: "きのうの話" });
    await settled();
    now.mockRestore();
    await close(first);

    onlineManager.setOnline(true);
    await start();
    expect(mockSend).toHaveBeenCalledTimes(1);
    expect(useOutbox.getState().items.c1?.[0]).toMatchObject({
      text: "きのうの話",
      status: "failed",
    });
  });

  it("is not kept once the server has it, and files are never kept", async () => {
    const running = await start();
    send(running.queryClient, "c1", { text: "やあ" });
    await settled();
    expect(mockSend).toHaveBeenCalledTimes(1);
    expect(keptFile()).toBeUndefined();

    onlineManager.setOnline(false);
    mockSend.mockRejectedValueOnce(new TypeError("Network request failed"));
    send(running.queryClient, "c1", {
      text: "写真",
      files: [{ kind: "file", uri: "file:///a.pdf", name: "a.pdf", type: "" }],
    });
    await settled();
    expect(keptFile()).toBeUndefined();
  });

  it("is never written to the device when it goes into a secret talk", async () => {
    const running = await start();
    const talk = create(chat.ConversationSchema, {
      id: "s1",
      kind: chat.ConversationKind.SECRET,
      members: [person({ id: "u1" }), person({ id: "u2" })],
    });
    running.queryClient.setQueryData(chatKeys.conversation("s1"), talk);
    onlineManager.setOnline(false);
    mockSecretSend.mockRejectedValueOnce(new TypeError("Network request failed"));
    send(running.queryClient, "s1", { text: "ひみつ" });
    await settled();
    // Encrypted by the engine, never handed to the server as it is.
    expect(mockSecretSend).toHaveBeenCalledWith(
      talk,
      "u1",
      "client-1",
      { t: "text", text: "ひみつ" },
      [],
    );
    expect(mockSend).not.toHaveBeenCalled();
    expect(useOutbox.getState().items.s1).toHaveLength(1);
    expect([...files.values()].join()).not.toContain("ひみつ");
  });

  it("goes with the account that signs out", async () => {
    const running = await start();
    onlineManager.setOnline(false);
    mockSend.mockRejectedValueOnce(new TypeError("Network request failed"));
    send(running.queryClient, "c1", { text: "ひみつ" });
    await settled();
    expect(keptFile()).toContain("ひみつ");
    rememberSession({ status: "signedOut" } as never);
    expect(keptFile()).toBeUndefined();
  });
});

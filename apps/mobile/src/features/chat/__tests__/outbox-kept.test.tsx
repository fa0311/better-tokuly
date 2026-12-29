import { onlineManager, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react-native";
import { chat, create } from "@tokuly/api";
import { chatKeys } from "@tokuly/core/chat";
import { waitingFile } from "@tokuly/secret-talk/drawn";
import type { ReactNode } from "react";
import { rememberSession } from "#/features/session/kept";
import { files } from "#/testing/files";
import { person } from "#/testing/person";
import { testQueryClient } from "#/testing/query";
import { fetchConversation } from "../data";
import {
  clearOutbox,
  discard,
  forgetMessageFiles,
  previewMessage,
  send,
  useOutbox,
  useOutboxResend,
} from "../outbox";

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
const mockUpload = jest.fn();
jest.mock("#/features/media/upload", () => ({
  newUpload: (file: { uri: string }) => ({ uri: file.uri }),
  uploadFile: (...args: unknown[]) => mockUpload(...args),
}));
/** What the encrypted store of the account's secret talks has, over runs of the app. */
const mockWaiting = new Map<string, unknown>();
const mockSecretSend = jest.fn();
jest.mock("../secret/talk", () => ({
  secretTalks: {
    send: async (...args: unknown[]) => {
      const message = await mockSecretSend(...args);
      mockWaiting.delete(String(args[2]));
      return message;
    },
    sealFile: async () => ({
      about: { kind: "file" },
      file: { part: { size: 5 }, bytes: { uri: "file:///sealed", size: 9, discard: () => {} } },
    }),
    keepWaiting: async (_me: string, waiting: { clientId: string; files: unknown[] }) => {
      mockWaiting.set(waiting.clientId, waiting);
      return waiting.files;
    },
    noteWaiting: async (_me: string, waiting: { clientId: string }) => {
      if (mockWaiting.has(waiting.clientId)) mockWaiting.set(waiting.clientId, waiting);
    },
    waiting: async () => [...mockWaiting.values()],
    dropWaiting: async (_me: string, _talk: string, clientId: string) => {
      mockWaiting.delete(clientId);
    },
  },
}));
jest.mock("../secret/prepare", () => ({ prepareFile: async () => ({ content: {} }) }));
let mockIds = 0;
jest.mock("expo-crypto", () => ({ randomUUID: () => `client-${++mockIds}` }));
jest.mock("../data", () => ({
  messageClient: () => ({ sendMessage: jest.fn() }),
  chatSync: { pager: { catchUp: jest.fn(async () => {}) } },
  fetchConversation: jest.fn(async () => {}),
}));
jest.mock("@tokuly/core/chat", () => ({
  ...jest.requireActual("@tokuly/core/chat"),
  capabilitiesQuery: () => ({ queryKey: ["capabilities"], queryFn: () => ({}) }),
  capabilitiesOf: () => ({ maxSecretFileBytes: 1024 }),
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

const talk = create(chat.ConversationSchema, {
  id: "s1",
  kind: chat.ConversationKind.SECRET,
  members: [person({ id: "u1" }), person({ id: "u2" })],
});
const document = { kind: "file" as const, uri: "file:///picked/a.pdf", name: "a.pdf", type: "" };
const offline = new TypeError("Network request failed");

beforeEach(() => {
  jest.clearAllMocks();
  mockUpload.mockReset();
  mockSecretSend.mockReset();
  mockIds = 0;
  mockWaiting.clear();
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

  it("is not kept once the server has it", async () => {
    const running = await start();
    send(running.queryClient, "c1", { text: "やあ" });
    await settled();
    expect(mockSend).toHaveBeenCalledTimes(1);
    expect(keptFile()).toBeUndefined();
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

describe("a file on its way when the app closes", () => {
  const copies = () => [...files.keys()].filter((path) => path.includes("/uploads/"));

  beforeEach(() => files.set("picked/a.pdf", "a plan"));

  async function leave() {
    const first = await start();
    onlineManager.setOnline(false);
    mockUpload.mockRejectedValueOnce(offline);
    send(first.queryClient, "c1", { text: "写真", files: [document] });
    await settled();
    await close(first);
    // What was picked was only lent to the app.
    files.delete("picked/a.pdf");
  }

  it("is sent with its message when the app runs again", async () => {
    await leave();
    expect(copies()).toHaveLength(1);
    onlineManager.setOnline(true);
    mockUpload.mockResolvedValueOnce({ id: "asset-1" });
    await start();
    const [, , upload] = mockUpload.mock.calls[1] as [unknown, unknown, { uri: string }];
    expect(upload.uri).toBe("file:///documents/uploads/chat.main.client-1/0-a.pdf");
    expect(mockSend).toHaveBeenCalledWith(
      expect.objectContaining({
        clientId: "client-1",
        text: "写真",
        attachmentAssetIds: ["asset-1"],
      }),
    );
    // The server has it: nothing is left on the device.
    expect(copies()).toEqual([]);
    expect(keptFile()).toBeUndefined();
  });

  it("goes when its message is given up, also after the app ran again", async () => {
    await leave();
    mockUpload.mockRejectedValueOnce(offline);
    await start();
    const [item] = useOutbox.getState().items.c1 ?? [];
    expect(item).toMatchObject({ waiting: true, files: [{ name: "a.pdf" }] });
    await act(() => discard(item!));
    expect(copies()).toEqual([]);
    expect(keptFile()).toBeUndefined();
  });

  it("stays while its account is set aside, and goes when that is no longer on the device", async () => {
    await leave();
    forgetMessageFiles(new Set(["main", "other"]));
    expect(copies()).toHaveLength(1);
    mockAccount.sessionId = "other";
    forgetMessageFiles(new Set(["other"]));
    mockAccount.sessionId = "main";
    expect(copies()).toEqual([]);
  });

  it("is sent from where it was picked when the device has no room for a copy", async () => {
    files.delete("picked/a.pdf");
    const running = await start();
    mockUpload.mockResolvedValueOnce({ id: "asset-1" });
    send(running.queryClient, "c1", { text: "", files: [document] });
    await settled();
    expect(mockUpload.mock.calls[0]?.[2]).toEqual({ uri: "file:///picked/a.pdf" });
    expect(mockSend).toHaveBeenCalledTimes(1);
  });
});

describe("a secret talk's message on its way when the app closes", () => {
  const sent = create(chat.MessageSchema, { id: "m1", conversationId: "s1" });
  const clear = () => [...files.entries()].join();

  async function leave(draft: Parameters<typeof send>[2]) {
    const first = await start();
    first.queryClient.setQueryData(chatKeys.conversation("s1"), talk);
    onlineManager.setOnline(false);
    (draft.files ? mockUpload : mockSecretSend).mockRejectedValueOnce(offline);
    send(first.queryClient, "s1", draft);
    await settled();
    await close(first);
  }

  /** The next run, which knows the talk once it asked for it. */
  async function again() {
    onlineManager.setOnline(true);
    mockSecretSend.mockResolvedValue(sent);
    mockUpload.mockResolvedValue({ id: "asset-1" });
    jest.mocked(fetchConversation).mockImplementationOnce(async (queryClient) => {
      queryClient.setQueryData(chatKeys.conversation("s1"), talk);
      return talk;
    });
    const running = await start();
    await settled();
    return running;
  }

  it("is sent when the app runs again, and nothing it says is written in the clear", async () => {
    await leave({ text: "ひみつ" });
    expect(clear()).toContain(".main.outbox");
    expect(clear()).not.toMatch(/ひみつ|s1|client-1/);

    await again();
    expect(mockSecretSend).toHaveBeenLastCalledWith(
      talk,
      "u1",
      "client-1",
      { t: "text", text: "ひみつ" },
      [],
    );
    expect(mockSend).not.toHaveBeenCalled();
    expect(useOutbox.getState().items.s1).toEqual([]);
    expect(mockWaiting.size).toBe(0);
    expect(keptFile()).toBeUndefined();
  });

  it("goes with its file, which was encrypted before the app closed", async () => {
    await leave({ text: "みて", files: [document] });
    expect(clear()).not.toMatch(/みて|a\.pdf/);

    mockUpload.mockReset();
    await again();
    expect(mockUpload.mock.calls[0]?.[2]).toMatchObject({ uri: "file:///sealed" });
    expect(mockSecretSend).toHaveBeenLastCalledWith(
      talk,
      "u1",
      "client-1",
      expect.objectContaining({ t: "media", text: "みて" }),
      [expect.objectContaining({ about: { kind: "file" } })],
    );
    expect(mockWaiting.size).toBe(0);
  });

  it("shows its file by the encrypted one, and leaves nothing when it is given up", async () => {
    await leave({ text: "", files: [document] });
    jest.mocked(fetchConversation).mockRejectedValueOnce(offline);
    const running = await start();
    await settled();
    const [item] = useOutbox.getState().items.s1 ?? [];
    const { message } = previewMessage(item!, person({ id: "u1" }));
    expect(message.attachments).toMatchObject([
      { url: "", assetId: waitingFile(0), fileName: "a.pdf" },
    ]);
    await act(() => discard(item!));
    expect(mockWaiting.size).toBe(0);
    expect(keptFile()).toBeUndefined();
    await running.unmount();
  });
});

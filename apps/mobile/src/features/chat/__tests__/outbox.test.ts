import { onlineManager } from "@tanstack/react-query";
import { Code, ConnectError, media } from "@tokuly/api";
import { AssetFailedError, TransferError } from "@tokuly/core/errors";
import { uploadFile } from "#/features/media/upload";
import { person } from "#/testing/person";
import { testQueryClient } from "#/testing/query";
import {
  clearOutbox,
  discard,
  type Outgoing,
  previewMessage,
  resendWaiting,
  retry,
  send,
  useOutbox,
} from "../outbox";

const mockSend = jest.fn(async (_request: Record<string, unknown>) => ({}));
const mockOtherSend = jest.fn(async (_request: Record<string, unknown>) => ({}));
const mockAnswerPov = jest.fn(async (_request: Record<string, unknown>) => ({}));
const mockAccount = {
  sessionId: "main",
  userId: "u1",
  api: { service: () => ({ sendMessage: mockSend, answerPov: mockAnswerPov }) },
};
let mockActive = true;

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/lib/realtime", () => ({ realtime: () => ({ sendTyping: jest.fn() }) }));
jest.mock("#/features/media/upload", () => ({
  newUpload: ({ uri, name, type }: { uri: string; name: string; type: string }) => ({
    uri,
    name,
    contentType: type,
    size: 3,
  }),
  uploadFile: jest.fn(),
}));
jest.mock("expo-crypto", () => ({ randomUUID: () => "client-1" }));
jest.mock("../data", () => ({
  // Whoever is signed in now: never the one an outgoing message is sent through.
  messageClient: () => ({ sendMessage: mockOtherSend }),
  chatSync: { pager: { catchUp: jest.fn() } },
  fetchConversation: jest.fn(),
}));
jest.mock("#/features/session/account", () => ({
  currentAccount: () => mockAccount,
  isActive: () => mockActive,
}));

const file = (kind: "image" | "video" | "audio" | "file", name: string) => ({
  kind,
  uri: `file:///${name}`,
  name,
  type: "",
});

const settled = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(() => {
  jest.clearAllMocks();
  clearOutbox();
  mockActive = true;
  let id = 0;
  const stored = async () => ({ id: `asset-${++id}` }) as media.Asset;
  jest.mocked(uploadFile).mockImplementation(stored);
});

test("each file goes up for what it is; a video is not waited for", async () => {
  send(testQueryClient(), "c1", {
    text: "",
    files: [file("image", "a.jpg"), file("video", "b.mp4"), file("file", "c.pdf")],
  });
  await settled();
  const purposes = jest
    .mocked(uploadFile)
    .mock.calls.map(([account, purpose, { name }, { until }]) => [
      account === (mockAccount as unknown),
      name,
      purpose,
      until,
    ]);
  // The server goes on transcoding a video after the message is there.
  expect(purposes).toEqual([
    [true, "a.jpg", media.AssetPurpose.CHAT_IMAGE, "ready"],
    [true, "b.mp4", media.AssetPurpose.CHAT_VIDEO, "stored"],
    [true, "c.pdf", media.AssetPurpose.CHAT_FILE, "ready"],
  ]);
  expect(mockSend).toHaveBeenCalledWith(
    expect.objectContaining({
      conversationId: "c1",
      clientId: "client-1",
      attachmentAssetIds: ["asset-1", "asset-2", "asset-3"],
    }),
  );
});

test("the answer to a POV request goes to the request, as the account that took it", async () => {
  send(testQueryClient(), "c1", {
    text: "屋上だよ",
    files: [file("image", "pov.jpg")],
    povRequestId: "r1",
  });
  await settled();
  expect(mockAnswerPov).toHaveBeenCalledWith({
    requestId: "r1",
    attachmentAssetIds: ["asset-1"],
    clientId: "client-1",
    text: "屋上だよ",
  });
  expect(mockSend).not.toHaveBeenCalled();
  expect(mockOtherSend).not.toHaveBeenCalled();
});

test("a place goes out as the message's location", async () => {
  send(testQueryClient(), "c1", {
    text: "",
    location: { lat: 35.1, lng: 139.2, name: "駅前のカフェ", address: "" },
  });
  await settled();
  const request = mockSend.mock.calls[0]?.[0] as { location: { position: object } };
  expect(request.location).toMatchObject({
    position: { lat: 35.1, lng: 139.2 },
    name: "駅前のカフェ",
  });
});

// The files of one account never become a message of the next: not through the one that wrote
// it, and not through the one signed in now.
test("nothing is sent once another account took over while the files went up", async () => {
  let finish: (asset: media.Asset) => void = () => {};
  jest.mocked(uploadFile).mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  send(testQueryClient(), "c1", { text: "ひみつ", files: [file("image", "a.jpg")] });
  await settled();
  mockActive = false;
  finish({ id: "asset-1" } as media.Asset);
  await settled();
  expect(mockSend).not.toHaveBeenCalled();
  expect(mockOtherSend).not.toHaveBeenCalled();
  expect(useOutbox.getState().items.c1).toEqual([]);
});

test("a retry goes on where the upload stopped, but sends anew what the server could not use", async () => {
  const failing = (error: Error) =>
    jest.mocked(uploadFile).mockImplementationOnce(async (_account, _purpose, start, options) => {
      options.save({ ...start, uploadId: "u1" });
      throw error;
    });
  const queryClient = testQueryClient();
  failing(new TransferError(500));
  send(queryClient, "c1", { text: "", files: [file("file", "big.bin")] });
  await settled();
  const outgoing = () => useOutbox.getState().items.c1?.[0] as Outgoing;
  expect(outgoing()).toMatchObject({ status: "failed" });
  failing(new AssetFailedError("PROCESSING_FAILED"));
  retry(queryClient, outgoing());
  await settled();
  retry(queryClient, outgoing());
  await settled();
  const starts = jest.mocked(uploadFile).mock.calls.map(([, , start]) => start.uploadId);
  expect(starts).toEqual([undefined, "u1", undefined]);
  expect(mockSend).toHaveBeenCalledTimes(1);
});

test("what an account left behind under way is nobody's", async () => {
  jest.mocked(uploadFile).mockImplementationOnce(async () => {
    mockActive = false;
    throw new Error("the account changed");
  });
  send(testQueryClient(), "c1", { text: "ひみつ", files: [file("image", "a.jpg")] });
  await settled();
  expect(useOutbox.getState().items.c1).toEqual([]);
});

describe("a message that got no answer", () => {
  afterEach(() => onlineManager.setOnline(true));

  it("waits while the phone is offline and goes out when the network is back", async () => {
    const queryClient = testQueryClient();
    onlineManager.setOnline(false);
    mockSend.mockRejectedValueOnce(new TypeError("Network request failed"));
    send(queryClient, "c1", { text: "トンネルの中！" });
    await settled();
    // Drawn as on its way, not as failed: nobody has to tap "retry".
    expect(useOutbox.getState().items.c1?.[0]).toMatchObject({ status: "sending", waiting: true });

    onlineManager.setOnline(true);
    resendWaiting(queryClient);
    await settled();
    expect(mockSend).toHaveBeenCalledTimes(2);
    // The same idempotency key: the server takes it once.
    expect(mockSend.mock.calls[1]?.[0]).toMatchObject({
      clientId: "client-1",
      text: "トンネルの中！",
    });
    expect(useOutbox.getState().items.c1?.[0]).toMatchObject({ status: "sending", waiting: false });
  });

  it("shows as waiting, and is not sent any more once it is taken back", async () => {
    const queryClient = testQueryClient();
    onlineManager.setOnline(false);
    mockSend.mockRejectedValueOnce(new TypeError("Network request failed"));
    send(queryClient, "c1", { text: "やっぱりなし" });
    await settled();
    const [item] = useOutbox.getState().items.c1 ?? [];
    if (!item) throw new Error("not in the outbox");
    expect(previewMessage(item, person({})).state).toEqual({
      status: "waiting",
    });
    discard(item);
    onlineManager.setOnline(true);
    resendWaiting(queryClient);
    await settled();
    expect(mockSend).toHaveBeenCalledTimes(1);
  });

  it("is not sent once another account is in use, not even through its own session", async () => {
    const queryClient = testQueryClient();
    onlineManager.setOnline(false);
    mockSend.mockRejectedValueOnce(new TypeError("Network request failed"));
    send(queryClient, "c1", { text: "ないしょ" });
    await settled();
    mockActive = false;
    onlineManager.setOnline(true);
    resendWaiting(queryClient);
    await settled();
    expect(mockSend).toHaveBeenCalledTimes(1);
    expect(mockOtherSend).not.toHaveBeenCalled();
    expect(useOutbox.getState().items.c1).toEqual([]);
  });

  it("waits for the person when the server refused it", async () => {
    mockSend.mockRejectedValueOnce(new ConnectError("blocked", Code.PermissionDenied));
    send(testQueryClient(), "c1", { text: "やあ" });
    await settled();
    expect(useOutbox.getState().items.c1?.[0]).toMatchObject({ status: "failed", waiting: false });
  });

  it("is given up to the person after a few tries with the network there", async () => {
    jest.useFakeTimers();
    try {
      mockSend.mockRejectedValue(new ConnectError("down", Code.Unavailable));
      send(testQueryClient(), "c1", { text: "やあ" });
      for (let round = 0; round < 8; round++) await jest.advanceTimersByTimeAsync(61_000);
      expect(mockSend).toHaveBeenCalledTimes(6);
      expect(useOutbox.getState().items.c1?.[0]).toMatchObject({ status: "failed" });
    } finally {
      mockSend.mockReset();
      mockSend.mockImplementation(async () => ({}));
      jest.useRealTimers();
    }
  });
});

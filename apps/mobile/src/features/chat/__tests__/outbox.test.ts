import { media } from "@tokuly/api";
import { uploadAndProcess, uploadFile } from "#/lib/upload";
import { testQueryClient } from "#/testing/query";
import { clearOutbox, send, useOutbox } from "../outbox";

const mockSend = jest.fn(async (_request: Record<string, unknown>) => ({}));
const mockOtherSend = jest.fn(async (_request: Record<string, unknown>) => ({}));
const mockAccount = {
  sessionId: "main",
  userId: "u1",
  api: { service: () => ({ sendMessage: mockSend }) },
};
let mockActive = true;

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/lib/realtime", () => ({ realtime: () => ({ sendTyping: jest.fn() }) }));
jest.mock("#/lib/upload", () => ({ uploadAndProcess: jest.fn(), uploadFile: jest.fn() }));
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
  jest.mocked(uploadAndProcess).mockImplementation(stored);
  jest.mocked(uploadFile).mockImplementation(stored);
});

test("each file goes up for what it is; a video is not waited for", async () => {
  send(testQueryClient(), "c1", {
    text: "",
    files: [file("image", "a.jpg"), file("video", "b.mp4"), file("file", "c.pdf")],
  });
  await settled();
  expect(uploadAndProcess).toHaveBeenCalledWith(
    expect.objectContaining({ name: "a.jpg" }),
    expect.objectContaining({ purpose: media.AssetPurpose.CHAT_IMAGE, api: mockAccount.api }),
  );
  expect(uploadAndProcess).toHaveBeenCalledWith(
    expect.objectContaining({ name: "c.pdf" }),
    expect.objectContaining({ purpose: media.AssetPurpose.CHAT_FILE }),
  );
  // The server goes on transcoding after the message is there.
  expect(uploadFile).toHaveBeenCalledWith(
    expect.objectContaining({ name: "b.mp4" }),
    expect.objectContaining({ purpose: media.AssetPurpose.CHAT_VIDEO }),
  );
  expect(mockSend).toHaveBeenCalledWith(
    expect.objectContaining({
      conversationId: "c1",
      clientId: "client-1",
      attachmentAssetIds: ["asset-1", "asset-2", "asset-3"],
    }),
  );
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
  jest.mocked(uploadAndProcess).mockImplementationOnce(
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

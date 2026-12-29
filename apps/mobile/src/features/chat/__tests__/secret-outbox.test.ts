import { chat, create, type media } from "@tokuly/api";
import { chatKeys } from "@tokuly/core/chat";
import { NetworkError } from "@tokuly/core/errors";
import { type UploadState, uploadFile } from "#/features/media/upload";
import { testQueryClient } from "#/testing/query";
import { clearOutbox, discard, retry, send, useOutbox } from "../outbox";
import { secretTalks } from "../secret/talk";

/** A file of a secret talk is encrypted once, however often its upload is tried. */

const mockAccount = { sessionId: "main", userId: "u1", api: { service: () => ({}) } };
const mockPrepare = jest.fn();

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/lib/realtime", () => ({ realtime: () => ({ sendTyping: jest.fn() }) }));
jest.mock("#/features/media/upload", () => ({ newUpload: jest.fn(), uploadFile: jest.fn() }));
jest.mock("expo-crypto", () => ({ randomUUID: () => "client-1" }));
jest.mock("../data", () => ({
  messageClient: jest.fn(),
  chatSync: { pager: { catchUp: jest.fn() } },
  fetchConversation: jest.fn(),
}));
jest.mock("#/features/session/account", () => ({
  currentAccount: () => mockAccount,
  isActive: () => true,
}));
jest.mock("../secret/prepare", () => ({ prepareFile: () => mockPrepare() }));
jest.mock("../secret/talk", () => ({
  secretTalks: {
    sealFile: jest.fn(),
    send: jest.fn(),
    keepWaiting: jest.fn(async (_me: string, { files }: { files: unknown[] }) => files),
    noteWaiting: jest.fn(async () => {}),
    dropWaiting: jest.fn(async () => {}),
  },
}));
jest.mock("@tokuly/core/chat", () => ({
  ...jest.requireActual("@tokuly/core/chat"),
  capabilitiesQuery: () => ({ queryKey: ["capabilities"], queryFn: () => ({}) }),
  capabilitiesOf: () => ({ maxSecretFileBytes: 1024 }),
}));

const settled = () => new Promise((resolve) => setTimeout(resolve, 20));
const item = () => useOutbox.getState().items.c1?.[0];
const queryClient = testQueryClient();
const bytes = { uri: "file:///sealed", size: 40, upload: undefined, discard: jest.fn() };
const clean = { discard: jest.fn() };

beforeEach(() => {
  jest.clearAllMocks();
  clearOutbox();
  queryClient.setQueryData(
    chatKeys.conversation("c1"),
    create(chat.ConversationSchema, { id: "c1", kind: chat.ConversationKind.SECRET }),
  );
  bytes.upload = undefined;
  mockPrepare.mockResolvedValue({ kind: "video", content: clean });
  jest
    .mocked(secretTalks.sealFile)
    .mockImplementation(
      async () => ({ about: { kind: "video" }, file: { part: { url: "" }, bytes } }) as never,
    );
  jest.mocked(secretTalks.send).mockResolvedValue(create(chat.MessageSchema, { id: "m1" }));
});

/** An upload that breaks off once the server has its first part. */
function breaksOff() {
  jest.mocked(uploadFile).mockImplementationOnce(async (_account, _purpose, start, { save }) => {
    save({ ...start, uploadId: "up-1", partSize: 16, partCount: 3 } as UploadState);
    throw new NetworkError("upload failed (network)");
  });
}

const begin = async () => {
  send(queryClient, "c1", {
    text: "",
    files: [{ kind: "video", uri: "file:///clip.mp4", name: "clip.mp4", type: "video/mp4" }],
  });
  await settled();
};

test("an upload that broke off goes on where it was, with the same encrypted file", async () => {
  breaksOff();
  await begin();
  expect(clean.discard).toHaveBeenCalled(); // The readable copy does not wait for the network.
  expect(bytes.discard).not.toHaveBeenCalled();

  jest.mocked(uploadFile).mockResolvedValueOnce({ id: "asset-1" } as media.Asset);
  retry(queryClient, item()!);
  await settled();
  expect(jest.mocked(uploadFile).mock.calls[1]?.[2]).toMatchObject({
    uri: "file:///sealed",
    uploadId: "up-1",
  });
  expect(secretTalks.sealFile).toHaveBeenCalledTimes(1);
  expect(secretTalks.send).toHaveBeenCalledTimes(1);
  expect(item()).toBeUndefined();
});

test("a message that is given up takes its encrypted file with it", async () => {
  breaksOff();
  await begin();
  discard(item()!);
  expect(bytes.discard).toHaveBeenCalled();
  expect(secretTalks.send).not.toHaveBeenCalled();
});

test("a message this phone has no room for is sent all the same", async () => {
  const error = jest.spyOn(console, "error").mockImplementation(() => {});
  jest.mocked(secretTalks.keepWaiting).mockRejectedValueOnce(new Error("the disk is full"));
  jest.mocked(uploadFile).mockResolvedValueOnce({ id: "asset-1" } as media.Asset);
  await begin();
  await settled();
  expect(secretTalks.send).toHaveBeenCalledTimes(1);
  expect(item()).toBeUndefined();
  error.mockRestore();
});

import { type Api, create, media } from "@tokuly/api";
import { sendMayPass } from "@tokuly/core/chat";
import { type Account, isActive } from "#/features/session/account";
import { uploadPicked } from "../upload";

jest.mock("#/features/session/account", () => {
  const isActive = jest.fn(() => true);
  return {
    isActive,
    ensureActive: () => {
      if (!isActive()) throw new Error("the account changed");
    },
  };
});

/** The phone's files and the system's transfer, at the edge: `mockEnds` says how a PUT does. */
const mockDisk = new Map([["file:///a.jpg", 3]]);
const mockSent: string[] = [];
let mockEnds: "offline" | number = 200;
jest.mock("expo-file-system", () => ({
  Paths: { document: "documents", cache: "cache" },
  Directory: class {},
  File: class {
    readonly uri: string;
    constructor(at: string) {
      this.uri = at;
    }
    type = "image/jpeg";
    get exists() {
      return mockDisk.has(this.uri);
    }
    get size() {
      return mockDisk.get(this.uri) ?? 0;
    }
    createUploadTask(url: string) {
      return {
        uploadAsync: async () => {
          mockSent.push(`${this.uri} to ${url}`);
          if (mockEnds === "offline") throw new Error("no route to host");
          return { status: mockEnds };
        },
        release() {},
      };
    }
  },
}));

const createUpload = jest.fn(async (_request: object) => ({
  uploadId: "u",
  assetId: "a",
  putUrl: "https://store/put",
  putHeaders: {},
}));
const abortUpload = jest.fn(async (_request: object) => ({}));
const completeUpload = async () => ({
  asset: create(media.AssetSchema, { id: "a", status: media.AssetStatus.READY }),
});
const account = {
  api: { service: () => ({ createUpload, abortUpload, completeUpload }) } as unknown as Api,
} as Account;
const upload = (uri = "file:///a.jpg") =>
  uploadPicked(account, media.AssetPurpose.CHAT_IMAGE, { uri, name: "a.jpg", type: "" }).then(
    () => undefined,
    (error: unknown) => error,
  );

beforeEach(() => {
  jest.clearAllMocks();
  mockSent.length = 0;
  mockEnds = 200;
});

it("hands the file to the system as it lies on the disk", async () => {
  expect(await upload()).toBeUndefined();
  expect(mockSent).toEqual(["file:///a.jpg to https://store/put"]);
  expect(createUpload.mock.calls[0]?.[0]).toMatchObject({
    contentType: "image/jpeg",
    sizeBytes: 3n,
  });
  expect(abortUpload).not.toHaveBeenCalled();
});

it("a message waits when the network went away under its file", async () => {
  mockEnds = "offline";
  const error = await upload();
  expect(error).toMatchObject({ name: "NetworkError" });
  expect(sendMayPass(error)).toBe(true);
  expect(abortUpload).toHaveBeenCalledWith({ uploadId: "u" });
});

it("but not when the store refused the file, or the file is gone", async () => {
  mockEnds = 413;
  const refused = await upload();
  expect(refused).toMatchObject({ name: "TransferError", status: 413 });
  expect(sendMayPass(refused)).toBe(false);

  createUpload.mockClear();
  const gone = await upload("file:///gone.jpg");
  expect(gone).toMatchObject({ name: "LocalFileError" });
  expect(sendMayPass(gone)).toBe(false);
  expect(createUpload).not.toHaveBeenCalled();
});

it("sends nothing for an account that is no longer the one in use", async () => {
  jest.mocked(isActive).mockReturnValueOnce(false);
  expect(await upload()).toMatchObject({ message: "the account changed" });
  expect(mockSent).toEqual([]);
});

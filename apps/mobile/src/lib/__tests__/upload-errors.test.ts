import { type Api, media } from "@tokuly/api";
import { sendMayPass } from "@tokuly/core/chat";
import { uploadFile } from "../upload";

const api = {
  service: () => ({
    createUpload: async () => ({ uploadId: "u", assetId: "a", putUrl: "/put", putHeaders: {} }),
    abortUpload: async () => ({}),
  }),
} as unknown as Api;
const upload = () =>
  uploadFile(
    { uri: "file:///a.jpg", name: "a.jpg", type: "image/jpeg" },
    { purpose: media.AssetPurpose.CHAT_IMAGE, api },
  ).then(
    () => undefined,
    (error: unknown) => error,
  );

/** The transfer, at the edge: `ends` says how it does. */
function transfer(ends: "onerror" | number) {
  globalThis.XMLHttpRequest = class {
    upload = {};
    status = 0;
    onload?: () => void;
    onerror?: () => void;
    open() {}
    setRequestHeader() {}
    send() {
      if (ends === "onerror") return this.onerror?.();
      this.status = ends;
      this.onload?.();
    }
  } as unknown as typeof XMLHttpRequest;
}

const { fetch, XMLHttpRequest } = globalThis;
beforeEach(() => {
  globalThis.fetch = (async () => ({ blob: async () => new Blob(["x"]) })) as never;
});
afterEach(() => Object.assign(globalThis, { fetch, XMLHttpRequest }));

it("a message waits when the network went away under its file", async () => {
  transfer("onerror");
  const error = await upload();
  expect(error).toMatchObject({ name: "NetworkError" });
  expect(sendMayPass(error)).toBe(true);
});

it("but not when the store refused the file, or the file is gone", async () => {
  transfer(413);
  const refused = await upload();
  expect(refused).toMatchObject({ name: "TransferError", status: 413 });
  expect(sendMayPass(refused)).toBe(false);

  globalThis.fetch = (async () => {
    throw new TypeError("Network request failed");
  }) as never;
  const gone = await upload();
  expect(gone).toMatchObject({ name: "LocalFileError" });
  expect(sendMayPass(gone)).toBe(false);
});

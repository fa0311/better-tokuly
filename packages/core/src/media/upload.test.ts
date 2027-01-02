import { Code, ConnectError } from "@connectrpc/connect";
import { create, type MessageInitShape, media } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { AssetFailedError, NetworkError, TransferError } from "../errors";
import {
  continueUpload,
  type HeldUpload,
  processed,
  shownUpload,
  uploadBytes,
  waitForAsset,
} from "./upload";

/** Bytes as a string stands for them: its length is the size. */
class Text {
  constructor(readonly text: string) {}
  get size() {
    return this.text.length;
  }
  slice(start: number, end: number) {
    return new Text(this.text.slice(start, end));
  }
}

const asset = (status: media.AssetStatus, error = "") =>
  create(media.AssetSchema, { id: "a1", status, error });

/** A media service that answers with `created` and records what it was asked. */
function service(
  created: MessageInitShape<typeof media.CreateUploadResponseSchema>,
  watched: media.Asset[] = [],
) {
  const calls: string[] = [];
  const client = {
    createUpload: async () => {
      calls.push("create");
      return create(media.CreateUploadResponseSchema, { uploadId: "u1", ...created });
    },
    getUploadParts: async ({ partNumbers }: { partNumbers: number[] }) => ({
      parts: partNumbers.map((part) => ({ partNumber: part, putUrl: `part-${part}` })),
    }),
    completeUpload: async () => {
      calls.push("complete");
      return { asset: asset(media.AssetStatus.PROCESSING) };
    },
    abortUpload: async () => {
      calls.push("abort");
      return {};
    },
    async *watchAsset() {
      for (const update of watched) yield { asset: update };
    },
  };
  return { calls, client: () => client as never };
}

const request = { purpose: media.AssetPurpose.CHAT_IMAGE, fileName: "a.jpg", contentType: "" };

describe("uploads", () => {
  it("send a small file in one request", async () => {
    const { calls, client } = service({ putUrl: "single", putHeaders: { "x-a": "1" } });
    const sent: string[] = [];
    const progress: number[] = [];
    await uploadBytes(
      client,
      request,
      new Text("abcd"),
      async (url, body, headers, onProgress) => {
        sent.push(`${url}:${body.text}:${headers["x-a"]}`);
        onProgress(2);
      },
      { onProgress: (fraction) => progress.push(fraction) },
    );
    expect(sent).toEqual(["single:abcd:1"]);
    expect(progress).toEqual([0.5, 1]);
    expect(calls).toEqual(["create", "complete"]);
  });

  it("send a large file in parts", async () => {
    const { client } = service({ partSizeBytes: 3n, partCount: 3 });
    const sent: string[] = [];
    await uploadBytes(client, request, new Text("abcdefgh"), async (url, body) => {
      sent.push(`${url}:${body.text}`);
    });
    expect(sent.sort()).toEqual(["part-1:abc", "part-2:def", "part-3:gh"]);
  });

  it("are aborted when the bytes do not get through", async () => {
    const { calls, client } = service({ putUrl: "single" });
    await expect(
      uploadBytes(client, request, new Text("ab"), () => Promise.reject(new Error("offline"))),
    ).rejects.toThrow("offline");
    expect(calls).toEqual(["create", "abort"]);
  });
});

describe("an upload that is gone on with", () => {
  /** A store that keeps the parts it got, and a service that says which. */
  function store(refuse: (url: string) => Error | undefined) {
    const { calls, client } = service({ partSizeBytes: 3n, partCount: 3 });
    const parts = new Map<number, string>();
    const service_ = {
      ...(client() as object),
      getUploadParts: async ({ partNumbers }: { partNumbers: number[] }) => ({
        completedPartNumbers: partNumbers.length === 0 ? [...parts.keys()] : [],
        parts: partNumbers.map((part) => ({ partNumber: part, putUrl: `part-${part}` })),
      }),
    };
    const sent: string[] = [];
    const put = async (url: string, body: Text) => {
      sent.push(url);
      const error = refuse(url);
      if (error) throw error;
      parts.set(Number(url.slice(5)), body.text);
    };
    let held: HeldUpload = {};
    const progress: number[] = [];
    const go = (parallel?: number) =>
      continueUpload(() => service_ as never, request, new Text("abcdefgh"), put, held, {
        save: (now) => {
          held = now;
        },
        onProgress: (fraction) => progress.push(fraction),
        parallel,
      });
    return { calls, sent, parts, progress, go, held: () => held };
  }

  it("sends only the parts that did not arrive, and is not given up in between", async () => {
    let down = true;
    const { calls, sent, parts, progress, go, held } = store((url) =>
      down && url === "part-2" ? new NetworkError("gone") : undefined,
    );
    await expect(go(1)).rejects.toThrow("gone");
    expect(sent.splice(0)).toEqual(["part-1", "part-2"]);
    expect(held()).toMatchObject({ uploadId: "u1", partSize: 3, partCount: 3 });

    down = false;
    progress.length = 0;
    await go(1);
    expect(sent).toEqual(["part-2", "part-3"]);
    expect([...parts.values()].sort()).toEqual(["abc", "def", "gh"]);
    expect(progress[0]).toBeCloseTo(3 / 8);
    expect(progress.at(-1)).toBe(1);
    expect(calls).toEqual(["create", "complete"]);
  });

  it("takes what was on its way beside the part that failed", async () => {
    let down = true;
    const { sent, parts, go } = store((url) =>
      down && url === "part-1" ? new NetworkError("gone") : undefined,
    );
    await expect(go(2)).rejects.toThrow("gone");
    expect(parts.has(2)).toBe(true);
    const missing = [1, 2, 3].filter((part) => !parts.has(part)).map((part) => `part-${part}`);
    down = false;
    sent.length = 0;
    await go(2);
    expect(sent.sort()).toEqual(missing);
  });

  it("starts over once when the store no longer takes it", async () => {
    let refused = false;
    const { calls, go } = store(() => {
      if (refused) return undefined;
      refused = true;
      return new TransferError(403);
    });
    await go(1);
    expect(calls).toEqual(["create", "create", "complete"]);
  });
});

describe("processing", () => {
  it("waits until the asset is ready", async () => {
    const { client } = service({}, [
      asset(media.AssetStatus.PROCESSING),
      asset(media.AssetStatus.READY),
    ]);
    const ready = await processed(client, asset(media.AssetStatus.PROCESSING));
    expect(ready.status).toBe(media.AssetStatus.READY);
  });

  it("goes on waiting when the connection ends or breaks meanwhile", async () => {
    vi.useFakeTimers();
    const streams = [
      [asset(media.AssetStatus.PROCESSING)],
      new ConnectError("gone", Code.Unavailable),
      new ConnectError("no answer in time", Code.DeadlineExceeded),
      [asset(media.AssetStatus.READY)],
    ];
    const client = {
      async *watchAsset() {
        const next = streams.shift();
        if (next instanceof ConnectError) throw next;
        for (const update of next ?? []) yield { asset: update };
      },
    };
    const ready = waitForAsset(() => client as never, "a1");
    await vi.runAllTimersAsync();
    expect((await ready).status).toBe(media.AssetStatus.READY);
    vi.useRealTimers();
  });

  it("does not wait unseen for a moderator, and does where the screen says so", async () => {
    const { PROCESSING, READY } = media.AssetStatus;
    const client = {
      async *watchAsset() {
        yield { asset: { id: "a1", status: PROCESSING, check: media.AssetCheck.WITHHELD } };
        yield { asset: { id: "a1", status: READY, check: media.AssetCheck.UNSPECIFIED } };
      },
    };
    await expect(waitForAsset(() => client as never, "a1")).rejects.toMatchObject({
      reason: "ASSET_BEING_CHECKED",
    });
    await expect(
      waitForAsset(
        () => client as never,
        "a1",
        () => {},
      ),
    ).resolves.toMatchObject({
      status: READY,
    });
  });

  it("goes on when its screen is left, unless the upload is withheld", async () => {
    const { PROCESSING, READY } = media.AssetStatus;
    const { WAITING, WITHHELD, UNSPECIFIED } = media.AssetCheck;
    const told = (check: media.AssetCheck) => () => ({
      async *watchAsset(_: unknown, { signal }: { signal: AbortSignal }) {
        yield { asset: { id: "a1", status: PROCESSING, check } };
        if (check === WITHHELD)
          await new Promise((_resolve, reject) =>
            signal.addEventListener("abort", () => reject(new Error("closed"))),
          );
        yield { asset: { id: "a1", status: READY, check: UNSPECIFIED } };
      },
    });
    const wait = (check: media.AssetCheck) => {
      const upload = shownUpload((asset) => {
        if (asset.check === check) setTimeout(upload.leave);
      });
      return waitForAsset(told(check) as never, "a1", upload.onUpdate, upload.signal);
    };
    await expect(wait(WAITING)).resolves.toMatchObject({ status: READY });
    await expect(wait(WITHHELD)).rejects.toMatchObject({ reason: "ASSET_BEING_CHECKED" });
  });

  it("stops at once when it is called off between two connections", async () => {
    vi.useFakeTimers();
    const client = { async *watchAsset() {} };
    const controller = new AbortController();
    const waiting = waitForAsset(() => client as never, "a1", undefined, controller.signal);
    const refused = expect(waiting).rejects.toMatchObject({ name: "AbortError" });
    await vi.advanceTimersByTimeAsync(10);
    controller.abort();
    await refused;
    expect(vi.getTimerCount()).toBe(0);
    vi.useRealTimers();
  });

  it("gives up when no connection brings word of the asset", async () => {
    vi.useFakeTimers();
    const client = { watchAsset: vi.fn(async function* () {}) };
    const refused = expect(waitForAsset(() => client as never, "a1")).rejects.toThrow();
    await vi.runAllTimersAsync();
    await refused;
    expect(client.watchAsset).toHaveBeenCalledTimes(6);
    vi.useRealTimers();
  });

  it("does not wait for an asset that is gone", async () => {
    const client = {
      // biome-ignore lint/correctness/useYield: it is refused before anything comes.
      async *watchAsset() {
        throw new ConnectError("asset not found", Code.NotFound);
      },
    };
    await expect(waitForAsset(() => client as never, "a1")).rejects.toMatchObject({
      code: Code.NotFound,
    });
  });

  it("stops at once when its caller does", async () => {
    let asked = 0;
    const client = () => {
      asked++;
      throw new Error("the account changed");
    };
    await expect(waitForAsset(client, "a1")).rejects.toThrow("the account changed");
    expect(asked).toBe(1);
  });

  it("is over for a video as soon as it can be played", async () => {
    const { client } = service({}, [asset(media.AssetStatus.PLAYABLE)]);
    const playable = await processed(client, asset(media.AssetStatus.PROCESSING));
    expect(playable.status).toBe(media.AssetStatus.PLAYABLE);
    // Nothing is watched for one that already is.
    expect(await processed(service({}).client, playable)).toBe(playable);
  });

  it("says why the server refused the asset", async () => {
    const { client } = service({}, [asset(media.AssetStatus.FAILED, "MEDIA_TOO_LONG")]);
    const refused = processed(client, asset(media.AssetStatus.PROCESSING));
    await expect(refused).rejects.toBeInstanceOf(AssetFailedError);
    await expect(refused).rejects.toMatchObject({ reason: "MEDIA_TOO_LONG" });
  });
});

import type { MessageInitShape } from "@bufbuild/protobuf";
import { ConnectError, media } from "@tokuly/api";
import { AssetFailedError } from "../errors";
import { type ClientSource, retryDelay, shouldRetry } from "../query";
import { learnRecordingLimit } from "./limits";

type MediaClient = ClientSource<typeof media.MediaService>;

/** What an upload sends: a file's bytes, as a `Blob` is (only its size and slices are needed). */
export interface Bytes<B> {
  readonly size: number;
  slice(start: number, end: number): B;
}

/** Sends `body` to a presigned URL with `headers`, reporting the bytes sent so far. */
export type PutBytes<B> = (
  url: string,
  body: B,
  headers: Record<string, string>,
  onProgress: (loaded: number) => void,
) => Promise<void>;

/** The file an upload creates an asset for. */
export interface UploadRequest {
  purpose: media.AssetPurpose;
  fileName: string;
  contentType: string;
  /** What becomes part of a video when it is processed: a filter, a drawing. */
  look?: MessageInitShape<typeof media.VideoLookSchema>;
}

export interface UploadOptions {
  /** 0..1 as bytes reach the object store. */
  onProgress?(fraction: number): void;
  signal?: AbortSignal;
}

/** Parts uploaded at the same time for multipart uploads. */
const PARALLEL_PARTS = 3;

/**
 * Uploads `body` straight to object storage and returns the created asset.
 * Small files go up in one request; large ones in parallel parts. The asset
 * usually still needs processing afterwards: see `processed`.
 */
export async function uploadBytes<B extends Bytes<B>>(
  client: MediaClient,
  request: UploadRequest,
  body: B,
  put: PutBytes<B>,
  options: UploadOptions = {},
): Promise<media.Asset> {
  const { signal } = options;
  const created = await client().createUpload(
    { ...request, sizeBytes: BigInt(body.size) },
    { signal },
  );
  learnRecordingLimit(request.purpose, created.maxDurationSeconds);
  try {
    if (created.putUrl) {
      await put(created.putUrl, body, created.putHeaders, (loaded) =>
        options.onProgress?.(loaded / body.size),
      );
    } else {
      await putParts(client, body, created, put, options);
    }
    const completed = await client().completeUpload({ uploadId: created.uploadId }, { signal });
    options.onProgress?.(1);
    return completed.asset!;
  } catch (error) {
    // Do not leave a half-finished upload behind.
    void client()
      .abortUpload({ uploadId: created.uploadId })
      .catch(() => {});
    throw error;
  }
}

async function putParts<B extends Bytes<B>>(
  client: MediaClient,
  body: B,
  created: media.CreateUploadResponse,
  put: PutBytes<B>,
  options: UploadOptions,
): Promise<void> {
  const partSize = Number(created.partSizeBytes);
  const loaded = new Array<number>(created.partCount).fill(0);
  const report = () =>
    options.onProgress?.(loaded.reduce((sum, bytes) => sum + bytes, 0) / body.size);
  let next = 1;

  const worker = async () => {
    while (next <= created.partCount) {
      const partNumber = next++;
      const { parts } = await client().getUploadParts(
        { uploadId: created.uploadId, partNumbers: [partNumber] },
        { signal: options.signal },
      );
      const url = parts[0]?.putUrl;
      if (!url) throw new Error(`no upload URL for part ${partNumber}`);
      const start = (partNumber - 1) * partSize;
      const chunk = body.slice(start, Math.min(body.size, start + partSize));
      await put(url, chunk, {}, (bytes) => {
        loaded[partNumber - 1] = bytes;
        report();
      });
      loaded[partNumber - 1] = chunk.size;
      report();
    }
  };
  await Promise.all(Array.from({ length: Math.min(PARALLEL_PARTS, created.partCount) }, worker));
}

/** Resolves after `ms`, or as soon as `signal` ends the wait. */
function pause(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const done = () => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", done);
      resolve();
    };
    const timer = setTimeout(done, ms);
    signal?.addEventListener("abort", done);
  });
}

/** Connections lost one after the other, without word of the asset, before the wait gives up. */
const RECONNECTS = 5;

/**
 * Whether an upload can be used: attached, shown, played. A short video is
 * before it is READY; the rest of it (sizes, the MP4) joins by itself.
 */
export const isPlayable = ({ status }: Pick<media.Asset, "status">): boolean =>
  status === media.AssetStatus.PLAYABLE || status === media.AssetStatus.READY;

/**
 * Resolves once the asset can be used (`isPlayable`) and rejects if it
 * failed. `onUpdate` receives how it goes meanwhile. An upload can wait for
 * its check for hours, longer than a connection lasts: a stream that ends or
 * breaks before the asset is settled is opened again. A withheld one waits for
 * a person's decision: without `onUpdate`, so with nobody told what it waits
 * for, that ends the wait with ASSET_BEING_CHECKED instead of never.
 */
export async function waitForAsset(
  client: MediaClient,
  assetId: string,
  onUpdate?: (asset: media.Asset) => void,
  signal?: AbortSignal,
): Promise<media.Asset> {
  for (let lost = 0; ; lost++) {
    let broken: unknown;
    try {
      for await (const update of client().watchAsset({ assetId }, { signal })) {
        const asset = update.asset;
        if (!asset) continue;
        lost = 0;
        onUpdate?.(asset);
        if (isPlayable(asset)) return asset;
        if (asset.status === media.AssetStatus.FAILED)
          throw new AssetFailedError(asset.error || "PROCESSING_FAILED", asset.maxDurationSeconds);
        if (!onUpdate && asset.check === media.AssetCheck.WITHHELD)
          throw new AssetFailedError("ASSET_BEING_CHECKED");
      }
    } catch (error) {
      signal?.throwIfAborted();
      // Only a lost connection is made again: what else is thrown comes from the asset or the caller.
      if (!(error instanceof ConnectError) || !shouldRetry(0, error)) throw error;
      broken = error;
    }
    signal?.throwIfAborted();
    if (lost >= RECONNECTS) throw broken ?? new AssetFailedError("PROCESSING_FAILED");
    await pause(retryDelay(lost, broken), signal);
    signal?.throwIfAborted();
  }
}

/**
 * The options of an upload that goes on when its screen is left (`leave`), for what is saved as
 * soon as it is ready. Only a withheld one ends there, with ASSET_BEING_CHECKED: a moderator may
 * take days, and nobody would see what it waits for. `show` receives how the asset is.
 */
export function shownUpload(show: (asset: media.Asset) => void) {
  const controller = new AbortController();
  let withheld = false;
  let left = false;
  const settle = () => {
    if (left && withheld) controller.abort(new AssetFailedError("ASSET_BEING_CHECKED"));
  };
  return {
    signal: controller.signal,
    onUpdate(asset: media.Asset) {
      withheld = asset.check === media.AssetCheck.WITHHELD;
      show(asset);
      settle();
    },
    leave() {
      left = true;
      settle();
    },
  };
}

/**
 * The asset once it is usable: at once when it is already, after its processing otherwise.
 * `onUpdate` receives how it goes meanwhile.
 */
export function processed(
  client: MediaClient,
  asset: media.Asset,
  signal?: AbortSignal,
  onUpdate?: (asset: media.Asset) => void,
): Promise<media.Asset> {
  return isPlayable(asset)
    ? Promise.resolve(asset)
    : waitForAsset(client, asset.id, onUpdate, signal);
}

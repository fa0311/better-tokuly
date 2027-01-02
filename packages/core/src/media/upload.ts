import type { MessageInitShape } from "@bufbuild/protobuf";
import { ConnectError, errorReason, media, ranOutOfTime } from "@tokuly/api";
import { AssetFailedError, TransferError } from "../errors";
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

/**
 * How far the upload of one file came. Whoever keeps it (with the message or the post the file belongs
 * to) can go on from here after the connection broke, or after the app was closed.
 */
export interface HeldUpload {
  uploadId?: string;
  assetId?: string;
  /** A single-request upload: where the bytes go, and the headers its signature covers. */
  putUrl?: string;
  putHeaders?: Record<string, string>;
  /** A multipart upload: every part is `partSize` bytes but the last. */
  partSize?: number;
  partCount?: number;
  /** The single PUT went through. */
  sent?: boolean;
  /** CompleteUpload went through: the asset exists and is (being) processed. */
  completed?: boolean;
}

export interface UploadOptions {
  /** 0..1 as bytes reach the object store. */
  onProgress?(fraction: number): void;
  signal?: AbortSignal;
}

export interface ContinueOptions extends UploadOptions {
  /** Called with every change worth keeping: it began, its bytes are in, it is complete. */
  save(held: HeldUpload): void;
  /** Parts on their way at the same time, each in memory meanwhile. */
  parallel?: number;
}

/** Parts uploaded at the same time for multipart uploads. */
const PARALLEL_PARTS = 3;

/** The server discarded the upload (it expired, or never finished in time), or a presigned URL of it expired. */
const isGone = (error: unknown): boolean =>
  ["UPLOAD_NOT_FOUND", "UPLOAD_NOT_ACTIVE"].includes(errorReason(error) ?? "") ||
  (error instanceof TransferError && error.status === 403);

/**
 * Uploads `body` straight to object storage, going on from `held`, and returns the asset. Small files go
 * up in one request, which is sent again as a whole; of a large one only the parts the store does not
 * hold yet are sent. What fails is kept as it is, for the next try. An upload the server gave up
 * meanwhile starts over, once. The asset usually still needs processing afterwards: see `processed`.
 */
export async function continueUpload<B extends Bytes<B>>(
  client: MediaClient,
  request: UploadRequest,
  body: B,
  put: PutBytes<B>,
  held: HeldUpload,
  options: ContinueOptions,
): Promise<media.Asset> {
  try {
    return await goOn(client, request, body, put, held, options);
  } catch (error) {
    if (!isGone(error)) throw error;
    options.save({});
    return goOn(client, request, body, put, {}, options);
  }
}

async function goOn<B extends Bytes<B>>(
  client: MediaClient,
  request: UploadRequest,
  body: B,
  put: PutBytes<B>,
  start: HeldUpload,
  options: ContinueOptions,
): Promise<media.Asset> {
  const { signal, onProgress, save } = options;
  let held = start;
  const keep = (change: HeldUpload) => {
    held = { ...held, ...change };
    save(held);
  };
  signal?.throwIfAborted();
  if (!held.uploadId) {
    const created = await client().createUpload(
      { ...request, sizeBytes: BigInt(body.size) },
      { signal },
    );
    learnRecordingLimit(request.purpose, created.maxDurationSeconds);
    keep({
      uploadId: created.uploadId,
      assetId: created.assetId,
      putUrl: created.putUrl || undefined,
      putHeaders: created.putUrl ? created.putHeaders : undefined,
      partSize: Number(created.partSizeBytes),
      partCount: created.partCount,
    });
  }
  const { uploadId = "", assetId = "", putUrl } = held;
  if (held.completed) {
    const { asset } = await client().getAsset({ assetId }, { signal });
    onProgress?.(1);
    return known(asset);
  }
  if (!putUrl) await putParts(client, body, held, put, options);
  else if (!held.sent) {
    await put(putUrl, body, held.putHeaders ?? {}, (loaded) =>
      onProgress?.(loaded / Math.max(1, body.size)),
    );
    keep({ sent: true });
  }
  const { asset } = await client().completeUpload({ uploadId }, { signal });
  keep({ completed: true });
  onProgress?.(1);
  return known(asset);
}

function known(asset: media.Asset | undefined): media.Asset {
  if (!asset) throw new AssetFailedError("PROCESSING_FAILED");
  return asset;
}

/** Takes an upload that is not gone on with off the server; one that is complete stays. */
export function abandonUpload(client: MediaClient, held: HeldUpload | undefined): void {
  const { uploadId, completed } = held ?? {};
  if (!uploadId || completed) return;
  void client()
    .abortUpload({ uploadId })
    .catch(() => {});
}

/** `continueUpload` for a file that nothing goes on with: one that ends half-way is taken off the server. */
export async function uploadBytes<B extends Bytes<B>>(
  client: MediaClient,
  request: UploadRequest,
  body: B,
  put: PutBytes<B>,
  options: UploadOptions = {},
): Promise<media.Asset> {
  let held: HeldUpload = {};
  const save = (now: HeldUpload) => {
    held = now;
  };
  try {
    return await continueUpload(client, request, body, put, held, { ...options, save });
  } catch (error) {
    abandonUpload(client, held);
    throw error;
  }
}

/** Sends the parts the store does not hold yet. */
async function putParts<B extends Bytes<B>>(
  client: MediaClient,
  body: B,
  { uploadId = "", partSize = 0, partCount = 0 }: HeldUpload,
  put: PutBytes<B>,
  { onProgress, signal, parallel = PARALLEL_PARTS }: ContinueOptions,
): Promise<void> {
  const ask = (partNumbers: number[]) =>
    client().getUploadParts({ uploadId, partNumbers }, { signal });
  const rangeOf = (part: number) =>
    [(part - 1) * partSize, Math.min(body.size, part * partSize)] as const;
  const stored = new Set((await ask([])).completedPartNumbers);
  const parts = Array.from({ length: partCount }, (_, index) => index + 1);
  const loaded = parts.map((part) => {
    const [start, end] = rangeOf(part);
    return stored.has(part) ? end - start : 0;
  });
  const report = () =>
    onProgress?.(loaded.reduce((sum, bytes) => sum + bytes, 0) / Math.max(1, body.size));
  if (stored.size > 0) report();
  const missing = parts.filter((part) => !stored.has(part));
  let failed = false;

  const worker = async () => {
    for (let part = missing.shift(); part !== undefined && !failed; part = missing.shift()) {
      signal?.throwIfAborted();
      const url = (await ask([part])).parts[0]?.putUrl;
      if (!url) throw new Error(`no upload URL for part ${part}`);
      const [start, end] = rangeOf(part);
      const at = part - 1;
      await put(url, body.slice(start, end), {}, (bytes) => {
        loaded[at] = bytes;
        report();
      });
      loaded[at] = end - start;
      report();
    }
  };
  // What is on its way when one part fails still arrives, and need not be sent again.
  const ends = await Promise.allSettled(
    Array.from({ length: Math.min(parallel, missing.length) }, () =>
      worker().catch((error: unknown) => {
        failed = true;
        throw error;
      }),
    ),
  );
  for (const end of ends) if (end.status === "rejected") throw end.reason;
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
      const lostWord =
        error instanceof ConnectError && (shouldRetry(0, error) || ranOutOfTime(error));
      if (!lostWord) throw error;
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

import { media } from "@tokuly/api";
import { AssetFailedError } from "@tokuly/core/errors";
import {
  abandonUpload,
  continueUpload,
  type HeldUpload,
  processed,
  type UploadRequest,
} from "@tokuly/core/media";
import { type Account, ensureActive } from "#/features/session/account";
import { SERVER_URL } from "#/lib/config";
import { deleteFile, lookAt, putFile, slicePart } from "#/platform/transfer";

/** A file on the phone (a photo from the library or the camera), as the pickers hand it over. */
export interface LocalFile {
  uri: string;
  name: string;
  /** Its content type; "" when nobody said. */
  type: string;
}

/**
 * Where one file's upload stands. Kept with the post it belongs to, so an
 * upload goes on from here after the app went to the background, lost the
 * network or was closed (`continueUpload`).
 */
export interface UploadState extends HeldUpload {
  /** The copy of the file kept on the device (`platform/transfer.ts`). */
  uri: string;
  name: string;
  contentType: string;
  size: number;
  /** What becomes part of a video when it is processed: a filter, a drawing. */
  look?: UploadRequest["look"];
}

export interface UploadOptions {
  /**
   * `ready`: resolves once the asset is processed and READY (what a story
   * attaches). `stored`: once the upload is complete and processing queued
   * (a short takes it then and goes live by itself when it is ready).
   */
  until: "ready" | "stored";
  /** Called with every change worth keeping (an upload started, the bytes are in, completed). */
  save(state: UploadState): void;
  /** 0..1 as bytes reach the store. */
  onProgress(fraction: number): void;
  /** How the asset is while it is processed and checked (`until: "ready"`). */
  onUpdate?(asset: media.Asset): void;
  signal: AbortSignal;
}

/** The upload of a file that has not begun; a `LocalFileError` when the file is gone. */
export function newUpload({ uri, name, type }: LocalFile): UploadState {
  const found = lookAt(uri);
  const contentType = type || found.type || "application/octet-stream";
  return { uri, name, contentType, size: found.size };
}

/**
 * Uploads a file that nothing resumes (a profile picture, a stamp, an import): resolves once its asset can
 * be used. One that ends half-way is taken off the server.
 */
export async function uploadPicked(
  account: Account,
  purpose: media.AssetPurpose,
  file: LocalFile,
  options: Partial<Pick<UploadOptions, "onProgress" | "onUpdate" | "signal">> = {},
): Promise<media.Asset> {
  let state = newUpload(file);
  try {
    return await uploadFile(account, purpose, state, {
      until: "ready",
      save: (now) => {
        state = now;
      },
      onProgress: options.onProgress ?? (() => {}),
      onUpdate: options.onUpdate,
      signal: options.signal ?? new AbortController().signal,
    });
  } catch (error) {
    abandonUpload(() => account.api.service(media.MediaService), state);
    throw error;
  }
}

const absolute = (url: string) => (url.startsWith("/") ? `${SERVER_URL}${url}` : url);

/** A file on the phone, or a stretch of it, as an upload takes it. */
class PhoneBytes {
  constructor(
    private readonly uri: string,
    readonly size: number,
    private readonly from?: number,
  ) {}

  slice(start: number, end: number): PhoneBytes {
    return new PhoneBytes(this.uri, end - start, start);
  }

  /** Hands over a file with these bytes and nothing else, there until `use` is through. */
  async asFile(use: (uri: string) => Promise<void>): Promise<void> {
    if (this.from === undefined) return use(this.uri);
    const uri = await slicePart(this.uri, this.from, this.size);
    try {
      await use(uri);
    } finally {
      deleteFile(uri);
    }
  }
}

/**
 * Uploads one file as `account` and resolves once its asset is READY (or
 * stored, with `until: "stored"`); rejects with `AssetFailedError` when processing refused it (the server's
 * reason, e.g. MEDIA_TOO_LONG), with `AccountChanged` as soon as `account`
 * is no longer the active one, and with the network's error otherwise.
 * Nothing is ever sent as another account: every request is made with
 * `account`'s own API, and only while it is the active one.
 */
export async function uploadFile(
  account: Account,
  purpose: media.AssetPurpose,
  start: UploadState,
  { until, save, onProgress, onUpdate, signal }: UploadOptions,
): Promise<media.Asset> {
  const client = () => {
    ensureActive(account);
    return account.api.service(media.MediaService);
  };
  const { uri, name, contentType, size, look, ...held } = start;
  const asset = await continueUpload(
    client,
    { purpose, fileName: name, contentType, look },
    new PhoneBytes(uri, size),
    (url, body, headers, sent) =>
      body.asFile((file) => {
        ensureActive(account);
        return putFile(absolute(url), file, headers, sent, signal);
      }),
    held,
    {
      save: (now) => save({ uri, name, contentType, size, look, ...now }),
      onProgress,
      signal,
      // One part's bytes in memory at a time.
      parallel: 1,
    },
  );
  ensureActive(account);
  if (asset.status === media.AssetStatus.FAILED)
    throw new AssetFailedError(asset.error || "PROCESSING_FAILED", asset.maxDurationSeconds);
  if (until === "stored") return asset;
  const ready = await processed(
    client,
    asset,
    signal,
    // Left out where nothing shows the wait: a withheld upload is refused there.
    onUpdate &&
      ((update) => {
        ensureActive(account);
        onUpdate(update);
      }),
  );
  ensureActive(account);
  return ready;
}

/**
 * The files of a secret talk. A device encrypts each one before it leaves, with a key made for it
 * alone, and uploads the ciphertext; the message, inside its own encryption, says where it is and
 * how it opens (`ExternalPart`). So the server stores bytes it cannot read, and whoever can read the
 * message can check and open them.
 *
 * A file goes through in records, `aes128gcm` of RFC 8188: each is encrypted for its place, and the
 * last one says that it is the last, so one that is missing, moved or changed is found. No more than
 * a few of them are in memory at a time; the rest is where the platform keeps files (`FileDesk`).
 */
import { decrypt, encodings, encrypt } from "@apeleghq/rfc8188";
import { base64Decode, base64Encode } from "@bufbuild/protobuf/wire";
import { RECORD_BYTES, sealedSize } from "@tokuly/core/chat/sealed";
import type { HeldUpload } from "@tokuly/core/media";
import { SEALED_TYPE } from "./client";
import type { ExternalPart, MediaItem, MediaKind, PiecedPart, WholePart } from "./payload";
import { Refusal } from "./refusal";

const KEY_BYTES = 16;
/** What the encryption of a file as a whole added to it: GCM's tag. */
const WHOLE_EXTRA = 16;

/** Bytes that are not in memory: a `Blob` of the browser, a file on the phone. */
export interface StoredBytes {
  readonly size: number;
  stream(): ReadableStream<Uint8Array>;
  /** Removes what was made for a while only; a browser does that by itself. */
  discard?(): void;
}

/** Where a platform puts a file while it is worked on. */
export interface FileDesk<Stored extends StoredBytes = StoredBytes> {
  /** Writes all of `content`. When that breaks off, nothing of it stays and its error is thrown. */
  store(content: ReadableStream<Uint8Array>): Promise<Stored>;
  /** A SHA-256 that is fed in pieces, which WebCrypto has none of. */
  sha256(): { update(bytes: Uint8Array): unknown; digest(): Uint8Array };
}

/** The file cannot be shown, now or later: it is gone, or it is not what the message says. */
export class UnreadableFile extends Error {
  constructor(
    readonly why: "gone" | "damaged",
    options?: { cause?: unknown },
  ) {
    super(`the file of a secret talk is ${why}`, options);
    this.name = "UnreadableFile";
  }
}

/** The file is larger than the server takes. */
export class FileTooLarge extends Refusal {
  constructor(
    /** The most a file may have, in bytes. */
    readonly limit: number,
  ) {
    super("SECRET_FILE_TOO_LARGE", "the file is too large for a secret talk");
  }
}

/** WebCrypto takes no view of a shared buffer; nothing here is one. */
const plainBytes = (bytes: Uint8Array) => bytes as Uint8Array<ArrayBuffer>;
type Piece = ArrayBufferView | ArrayBufferLike;
const asBytes = (chunk: Piece): Uint8Array =>
  ArrayBuffer.isView(chunk)
    ? new Uint8Array(chunk.buffer, chunk.byteOffset, chunk.byteLength)
    : new Uint8Array(chunk);

const same = (a: Uint8Array, b: Uint8Array) =>
  a.length === b.length && a.every((byte, index) => byte === b[index]);

/** Bytes in memory as a stream of one piece. */
export const streamOf = (bytes: Uint8Array): ReadableStream<Uint8Array> =>
  new ReadableStream({
    start(controller) {
      controller.enqueue(bytes);
      controller.close();
    },
  });

/**
 * `content` as it is read, with a look at each piece, at the end, at an error, and when whoever reads it
 * stops before the end; the first three may throw.
 */
export function watched(
  content: ReadableStream<Piece>,
  on: {
    piece(bytes: Uint8Array): void;
    end?(): unknown;
    error?(error: unknown): unknown;
    stop?(): void;
  },
): ReadableStream<Uint8Array> {
  const reader = content.getReader();
  return new ReadableStream(
    {
      async pull(controller) {
        try {
          const { done, value } = await reader.read();
          if (done) {
            await on.end?.();
            controller.close();
            return;
          }
          const bytes = asBytes(value);
          on.piece(bytes);
          controller.enqueue(bytes);
        } catch (error) {
          void reader.cancel(error).catch(() => {});
          throw on.error?.(error) ?? error;
        }
      },
      cancel: (reason) => reader.cancel(reason).finally(on.stop),
    },
    { highWaterMark: 0 },
  );
}

/** Encrypts one file; `part` lacks only where it will be. */
export async function seal<Stored extends StoredBytes>(
  content: StoredBytes,
  { contentType, filename = "" }: { contentType: string; filename?: string },
  desk: FileDesk<Stored>,
): Promise<{ bytes: Stored; part: Omit<PiecedPart, "url"> }> {
  const key = crypto.getRandomValues(new Uint8Array(KEY_BYTES));
  const hash = desk.sha256();
  const records = await encrypt(
    encodings.aes128gcm,
    content.stream() as ReadableStream<Uint8Array<ArrayBuffer>>,
    RECORD_BYTES,
    new Uint8Array(),
    key,
  );
  const bytes = await desk.store(watched(records, { piece: (piece) => void hash.update(piece) }));
  if (bytes.size !== sealedSize(content.size)) {
    bytes.discard?.();
    throw new Error("the file changed while it was read");
  }
  return {
    bytes,
    part: {
      contentType,
      expires: 0,
      size: content.size,
      contentEncoding: "aes128gcm",
      key: base64Encode(key),
      hashAlg: 1,
      contentHash: base64Encode(hash.digest()),
      description: "",
      filename,
    },
  };
}

/** What the server has of a file, in bytes. */
export const storedSize = (part: ExternalPart): number =>
  "encAlg" in part ? part.size + WHOLE_EXTRA : sealedSize(part.size);

/**
 * Opens an encrypted file as it is read. What comes out is only the file once the stream has ended:
 * whoever reads it shows nothing before that. It fails with an `UnreadableFile` when the bytes are
 * not those the message says, whichever way, and with the error of `sealed` when that cannot be read.
 */
export function openFile(
  part: ExternalPart,
  sealed: StoredBytes,
  { sha256 }: Pick<FileDesk, "sha256">,
): ReadableStream<Uint8Array> {
  const hash = sha256();
  let unread: { error: unknown } | undefined;
  const source = watched(sealed.stream(), {
    piece: (piece) => void hash.update(piece),
    error: (error) => {
      unread = { error };
    },
  });
  let size = 0;
  return watched("encAlg" in part ? openWhole(part, source) : openRecords(part, source), {
    piece: (piece) => {
      size += piece.length;
    },
    end: () => {
      if (size !== part.size || !same(hash.digest(), base64Decode(part.contentHash)))
        throw new Error("not the file the message names");
    },
    error: (cause) => (unread ? unread.error : new UnreadableFile("damaged", { cause })),
  });
}

const openRecords = (part: PiecedPart, source: ReadableStream<Uint8Array>) =>
  decrypt(
    encodings.aes128gcm,
    source as ReadableStream<Uint8Array<ArrayBuffer>>,
    () => plainBytes(base64Decode(part.key)),
    RECORD_BYTES,
  );

/** A file from before files went in records: one AES-128-GCM call, so all of it is in memory. */
function openWhole(part: WholePart, source: ReadableStream<Uint8Array>) {
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const sealed = new Uint8Array(part.size + WHOLE_EXTRA);
      let at = 0;
      const reader = source.getReader();
      for (let next = await reader.read(); !next.done; next = await reader.read()) {
        sealed.set(next.value, at);
        at += next.value.length;
      }
      const algorithm = { name: "AES-GCM", iv: plainBytes(base64Decode(part.nonce)) };
      const key = plainBytes(base64Decode(part.key));
      const secret = await crypto.subtle.importKey("raw", key, "AES-GCM", false, ["decrypt"]);
      controller.enqueue(
        new Uint8Array(await crypto.subtle.decrypt(algorithm, secret, sealed.subarray(0, at))),
      );
      controller.close();
    },
  });
}

/**
 * `content`, with `end` once all of it was read well, before whoever reads it hears so, and `last`
 * however it ended: also when nobody reads on, as on a phone whose disk is full.
 */
export const followed = (
  content: ReadableStream<Uint8Array>,
  end: () => Promise<void>,
  last: () => void,
): ReadableStream<Uint8Array> =>
  watched(content, {
    piece: () => {},
    end: () => end().finally(last),
    error: (error) => {
      last();
      return error;
    },
    stop: last,
  });

/** A file to send, cleaned of what it says about its owner (`./clean`), with what is shown of it at once. */
export interface PreparedFile {
  kind: MediaKind;
  content: StoredBytes;
  contentType: string;
  /** Kept for files only: a photo's name can say when and where it was taken. */
  name?: string;
  /** A small JPEG of a photo or a video. */
  preview?: Uint8Array;
  width?: number;
  height?: number;
  duration?: number;
  waveform?: Uint8Array;
}

/** One encrypted upload: its bytes on this device, and the server's ID for them once it has them. */
export interface SealedUpload<Stored extends StoredBytes = StoredBytes> {
  part: Omit<PiecedPart, "url">;
  bytes: Stored;
  /** Set where it is uploaded; no screen draws it. */
  assetId?: string;
  /** How far its upload came: the next try goes on from there (`continueUpload`). */
  held?: HeldUpload;
}

/** A file encrypted on this device, to be uploaded and named by a message (`itemOf`). */
export interface SealedFile<Stored extends StoredBytes = StoredBytes> {
  about: Omit<MediaItem, "file" | "preview">;
  file: SealedUpload<Stored>;
  preview?: SealedUpload<Stored>;
}

/** A longer name keeps its end, with what kind of file it is. */
const MAX_NAME = 255;

/** A media type without its parameters ("audio/webm;codecs=opus"). */
const plainType = (type: string) => type.split(";")[0]?.trim().toLowerCase() || SEALED_TYPE;

/** Encrypts a file and its preview; `limit` is the most a file may have, before it is encrypted. */
export async function sealFile<Stored extends StoredBytes>(
  { kind, content, contentType, name, preview, ...shown }: PreparedFile,
  desk: FileDesk<Stored>,
  limit: number,
): Promise<SealedFile<Stored>> {
  if (content.size > limit) throw new FileTooLarge(limit);
  const file = await seal(
    content,
    {
      contentType: plainType(contentType),
      filename: kind === "file" ? name?.slice(-MAX_NAME) : undefined,
    },
    desk,
  );
  const small = preview && { size: preview.length, stream: () => streamOf(preview) };
  const sealedPreview =
    small &&
    (await seal(small, { contentType: "image/jpeg" }, desk).catch((error: unknown) => {
      file.bytes.discard?.();
      throw error;
    }));
  return {
    about: {
      kind,
      ...(shown.width && shown.height && { width: shown.width, height: shown.height }),
      ...(shown.duration !== undefined && { duration: shown.duration }),
      ...(shown.waveform?.length && { waveform: base64Encode(shown.waveform) }),
    },
    file,
    ...(sealedPreview && { preview: sealedPreview }),
  };
}

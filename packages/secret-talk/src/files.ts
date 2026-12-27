/**
 * The files of a secret talk. A device encrypts each one before it leaves, with a key and a nonce
 * made for it alone, and uploads the ciphertext; the message, inside its own encryption, says where
 * it is and how it opens (`ExternalPart`). So the server stores bytes it cannot read, and whoever
 * can read the message can check and open them.
 *
 * A file is one AES-128-GCM call, in memory as a whole.
 */
import { base64Decode, base64Encode } from "@bufbuild/protobuf/wire";
import type { ExternalPart, MediaItem, MediaKind } from "./payload";
import { Refusal } from "./refusal";

const ALGORITHM = "AES-GCM";
const KEY_BYTES = 16;
const NONCE_BYTES = 12;
/** What the encryption adds to a file: GCM's tag. */
export const SEAL_BYTES = 16;

/** What an encrypted upload is declared as, whatever it holds. */
export const SEALED_TYPE = "application/octet-stream";

/** The file cannot be shown, now or later: it is gone, or it is not what the message says. */
export class UnreadableFile extends Error {
  constructor(readonly why: "gone" | "damaged") {
    super(`the file of a secret talk is ${why}`);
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

type Bytes = Uint8Array<ArrayBuffer>;
/** WebCrypto takes no view of a shared buffer; nothing here is one. */
const plainBytes = (bytes: Uint8Array) => bytes as Bytes;

async function sha256(bytes: Uint8Array): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", plainBytes(bytes)));
}

const same = (a: Uint8Array, b: Uint8Array) =>
  a.length === b.length && a.every((byte, index) => byte === b[index]);

/** Encrypts one file; `part` lacks only where it will be. */
export async function sealFile(
  content: Uint8Array,
  { contentType, filename = "" }: { contentType: string; filename?: string },
): Promise<{ sealed: Uint8Array; part: Omit<ExternalPart, "url"> }> {
  const key = crypto.getRandomValues(new Uint8Array(KEY_BYTES));
  const nonce = crypto.getRandomValues(new Uint8Array(NONCE_BYTES));
  const secret = await crypto.subtle.importKey("raw", key, ALGORITHM, false, ["encrypt"]);
  const sealed = new Uint8Array(
    await crypto.subtle.encrypt({ name: ALGORITHM, iv: nonce }, secret, plainBytes(content)),
  );
  return {
    sealed,
    part: {
      contentType,
      expires: 0,
      size: content.length,
      encAlg: 1,
      key: base64Encode(key),
      nonce: base64Encode(nonce),
      aad: "",
      hashAlg: 1,
      contentHash: base64Encode(await sha256(sealed)),
      description: "",
      filename,
    },
  };
}

/** Checks a downloaded file against what the message says of it, and opens it. */
export async function openFile(part: ExternalPart, sealed: Uint8Array): Promise<Uint8Array> {
  if (
    sealed.length !== part.size + SEAL_BYTES ||
    !same(await sha256(sealed), base64Decode(part.contentHash))
  )
    throw new UnreadableFile("damaged");
  try {
    const secret = await crypto.subtle.importKey(
      "raw",
      plainBytes(base64Decode(part.key)),
      ALGORITHM,
      false,
      ["decrypt"],
    );
    return new Uint8Array(
      await crypto.subtle.decrypt(
        { name: ALGORITHM, iv: plainBytes(base64Decode(part.nonce)) },
        secret,
        plainBytes(sealed),
      ),
    );
  } catch {
    throw new UnreadableFile("damaged");
  }
}

/** A file to send, cleaned of what it says about its owner (`./clean`), with what is shown of it at once. */
export interface PreparedFile {
  kind: MediaKind;
  content: Uint8Array;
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

/** A file on the server, encrypted: what the message says of it, and its contents by upload. */
export interface SealedFile {
  item: MediaItem;
  contents: Array<[assetId: string, content: Uint8Array]>;
}

/** A longer name keeps its end, with what kind of file it is. */
const MAX_NAME = 255;

/** A media type without its parameters ("audio/webm;codecs=opus"). */
const plainType = (type: string) => type.split(";")[0]?.trim().toLowerCase() || SEALED_TYPE;

/**
 * Encrypts and uploads a file and its preview. `upload` stores bytes and says the upload's ID;
 * `limit` is the most a file may have, before it is encrypted.
 */
export async function sendFile(
  file: PreparedFile,
  upload: (sealed: Uint8Array) => Promise<string>,
  limit: number,
): Promise<SealedFile> {
  if (file.content.length > limit) throw new FileTooLarge(limit);
  const contents: SealedFile["contents"] = [];
  const put = async (content: Uint8Array, contentType: string, filename?: string) => {
    const { sealed, part } = await sealFile(content, {
      contentType: plainType(contentType),
      filename: filename?.slice(-MAX_NAME),
    });
    const url = await upload(sealed);
    contents.push([url, content]);
    return { ...part, url };
  };
  const preview = file.preview && (await put(file.preview, "image/jpeg"));
  const item: MediaItem = {
    kind: file.kind,
    file: await put(file.content, file.contentType, file.kind === "file" ? file.name : undefined),
    ...(preview && { preview }),
    ...(file.width && file.height && { width: file.width, height: file.height }),
    ...(file.duration !== undefined && { duration: file.duration }),
    ...(file.waveform?.length && { waveform: base64Encode(file.waveform) }),
  };
  return { item, contents };
}

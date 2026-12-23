import { type Api, media } from "@tokuly/api";
import { LocalFileError, NetworkError, TransferError } from "@tokuly/core/errors";
import * as uploads from "@tokuly/core/media";
import { api } from "#/lib/api";
import { SERVER_URL } from "#/lib/config";

const mediaClient = (options: { api?: Api }) => () =>
  (options.api ?? api()).service(media.MediaService);

/** A file on the device (a photo from the library or the camera), as the pickers hand it over. */
export interface LocalFile {
  uri: string;
  name: string;
  type: string;
}

export interface UploadOptions {
  purpose: media.AssetPurpose;
  /** 0..1 as bytes reach the object store. */
  onProgress?(fraction: number): void;
  /** How the asset is while it is processed and checked (`uploadAndProcess`). */
  onUpdate?(asset: media.Asset): void;
  /** Ends the wait for its processing (`uploadAndProcess`). */
  signal?: AbortSignal;
  /** The account the upload belongs to (`Account.api`); the active one when left out. */
  api?: Api;
}

/** An upload URL the server gave as a path is on the app's own server. */
const absolute = (url: string) => (url.startsWith("/") ? `${SERVER_URL}${url}` : url);

/** XMLHttpRequest, because fetch cannot report upload progress. */
function put(
  url: string,
  body: Blob,
  headers: Record<string, string>,
  onProgress: (loaded: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("PUT", absolute(url));
    for (const [name, value] of Object.entries(headers)) request.setRequestHeader(name, value);
    request.upload.onprogress = (event) => onProgress(event.loaded);
    request.onload = () =>
      request.status >= 200 && request.status < 300
        ? resolve()
        : reject(new TransferError(request.status));
    request.onerror = () => reject(new NetworkError("upload failed (network)"));
    request.send(body);
  });
}

/**
 * The web's upload flow on the phone: the bytes go straight to object
 * storage (one request, or parts for a large file). The asset usually still
 * needs processing afterwards: `uploadAndProcess` waits for it. A
 * half-finished upload is aborted.
 */
export async function uploadFile(file: LocalFile, options: UploadOptions): Promise<media.Asset> {
  // A file that is gone fails as a request without an answer does, and would read as "offline".
  const blob = await fetch(file.uri)
    .then((read) => read.blob())
    .catch((cause: unknown) => {
      throw new LocalFileError(`cannot read ${file.name}`, { cause });
    });
  return uploads.uploadBytes(
    mediaClient(options),
    {
      purpose: options.purpose,
      fileName: file.name,
      contentType: file.type || blob.type || "application/octet-stream",
    },
    blob,
    put,
    options,
  );
}

/** `uploadFile`, then the asset is processed and waited for. */
export async function uploadAndProcess(
  file: LocalFile,
  options: UploadOptions,
): Promise<media.Asset> {
  return uploads.processed(
    mediaClient(options),
    await uploadFile(file, options),
    options.signal,
    options.onUpdate,
  );
}

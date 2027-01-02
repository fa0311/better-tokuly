import { LocalFileError, NetworkError, TransferError } from "@tokuly/core/errors";
import { listOf, parseJson } from "@tokuly/core/stored";
import { randomUUID } from "expo-crypto";
import { Directory, File, FileMode, Paths } from "expo-file-system";
import type * as v from "valibot";
import { wholeOf, writeWhole } from "./whole-file";

/**
 * Moving the bytes of an upload: the device side of the media flow. Files to
 * upload are kept in the app's own documents folder (a library pick or a
 * recording may live somewhere the OS clears), so an upload can resume after
 * the app was closed. PUTs go through the OS's own transfer: on iOS a
 * background URL session, which goes on while the app is suspended.
 */

const ROOT = new Directory(Paths.document, "uploads");

/**
 * The folders this run of the app keeps files in and has not thrown away
 * yet: posts and drafts still open. A folder no one holds is from a run that
 * ended (the app was killed mid-way) and may be swept.
 */
const held = new Set<string>();

function folder(postId: string): Directory {
  const directory = new Directory(ROOT, postId);
  // Android's file copier requires the destination parent to exist. Create
  // the full path recursively in case an earlier cleanup removed the root.
  directory.create({ idempotent: true, intermediates: true });
  return directory;
}

/**
 * Copies a picked or recorded file into the folder of a post or a draft; the
 * folder is held until `forgetFiles`. Resolves to the kept copy's URI and
 * size, or rejects with a `LocalFileError` when the file cannot be copied
 * (one the OS took back, or a folder it refused).
 */
export async function keepFile(
  postId: string,
  uri: string,
  name: string,
): Promise<{ uri: string; size: number }> {
  held.add(postId);
  try {
    // Some Android document providers return a display name containing path
    // separators. Treat it as a filename so copy never targets an uncreated
    // nested directory.
    const basename = name.split(/[\\/]/).pop();
    const filename = basename && basename !== "." && basename !== ".." ? basename : "upload";
    const kept = new File(folder(postId), filename);
    if (kept.exists) kept.delete();
    await new File(uri).copy(kept);
    return { uri: kept.uri, size: kept.size };
  } catch (error) {
    throw new LocalFileError(`cannot keep ${name}`, { cause: error });
  }
}

/** Throws away everything kept for a post or a draft (posted, or given up). */
export function forgetFiles(postId: string): void {
  held.delete(postId);
  const directory = new Directory(ROOT, postId);
  if (directory.exists) directory.delete();
}

const CHAT = "chat.";

/** The folder of a chat message's files; without `clientId`, what those of the session begin with. */
export const messageFolder = (sessionId: string, clientId = "") =>
  `${CHAT}${sessionId}.${clientId}`;

/** Where a file kept in an earlier run is now: iOS moves the app's own folder with an update. */
export const keptFile = (postId: string, uri: string): string =>
  new File(new Directory(ROOT, postId), new File(uri).name).uri;

/** Throws away the chat messages' folders `stray` says are nobody's any more. */
export function forgetMessageFolders(stray: (folder: string) => boolean): void {
  if (!ROOT.exists) return;
  for (const entry of ROOT.list())
    if (entry instanceof Directory && entry.name.startsWith(CHAT) && stray(entry.name))
      forgetFiles(entry.name);
}

/**
 * Throws away the folders left by an earlier run: those of no post in
 * `queued`, of no chat message (`forgetMessageFolders`) and of nothing open in this run (a draft whose picked photo was
 * just copied, while the app came back from the picker, stays).
 */
export function forgetStrayFiles(queued: ReadonlySet<string>): void {
  if (!ROOT.exists) return;
  for (const entry of ROOT.list())
    if (
      entry instanceof Directory &&
      !entry.name.startsWith(CHAT) &&
      !queued.has(entry.name) &&
      !held.has(entry.name)
    )
      entry.delete();
}

const QUEUE = "queue.json";

/**
 * The posts on their way, as last written, through `schema`: `[]` when there
 * are none or the file is unreadable, and a post that does not fit is left out.
 */
export async function readQueue<const Post extends v.GenericSchema>(
  post: Post,
): Promise<v.InferOutput<Post>[]> {
  const file = wholeOf(new File(ROOT, QUEUE));
  if (!file) return [];
  let text: string;
  try {
    text = await file.text();
  } catch {
    return [];
  }
  return parseJson(listOf(post), text) ?? [];
}

export function writeQueue<T>(posts: T[]): void {
  if (!ROOT.exists) ROOT.create({ idempotent: true });
  writeWhole(new File(ROOT, QUEUE), JSON.stringify(posts));
}

/** Copied at once: a part is as large as the server says, and Android gives the app as little as 192 MB. */
const COPIED_BYTES = 1024 * 1024;

/** Writes bytes `[offset, offset + length)` of a file to a file of their own, for one part of a multipart upload. */
export async function slicePart(uri: string, offset: number, length: number): Promise<string> {
  const source = new File(uri);
  // Files of the same name may go up at the same time.
  const part = new File(Paths.cache, `part-${randomUUID()}`);
  const from = source.open(FileMode.ReadOnly);
  try {
    from.offset = offset;
    part.create();
    const to = part.open(FileMode.WriteOnly);
    try {
      for (let left = length; left > 0; ) {
        const bytes = await from.readBytes(Math.min(COPIED_BYTES, left));
        if (!bytes.length) throw new LocalFileError(`${uri} ended early`);
        await to.writeBytes(bytes);
        left -= bytes.length;
      }
    } finally {
      to.close();
    }
  } catch (error) {
    if (part.exists) part.delete();
    throw error;
  } finally {
    from.close();
  }
  return part.uri;
}

/** The size of a file on the phone, in bytes. */
export const sizeOf = (uri: string): number => new File(uri).size;

/** What an upload has to say of a file on the phone; a `LocalFileError` when it is not there. */
export function lookAt(uri: string): { size: number; type: string } {
  let file: File;
  try {
    file = new File(uri);
    if (file.exists) return { size: file.size, type: file.type };
  } catch (cause) {
    throw new LocalFileError(`cannot read ${uri}`, { cause });
  }
  throw new LocalFileError(`${uri} is gone`);
}

/** Deletes a picked or recorded file, where it is a copy in the app's own cache; never the person's own. */
export function forgetPicked(uri: string): void {
  if (uri.startsWith(Paths.cache.uri)) deleteFile(uri);
}

export function deleteFile(uri: string): void {
  const file = new File(uri);
  if (file.exists) file.delete();
}

/**
 * PUTs a file as the request body. Resolves once the store took it; rejects
 * with a `TransferError` for a refusal, with an `AbortError` when `signal`
 * fired, and with a `NetworkError` otherwise.
 */
export async function putFile(
  url: string,
  uri: string,
  headers: Record<string, string>,
  onProgress: (sent: number) => void,
  signal: AbortSignal,
): Promise<void> {
  const task = new File(uri).createUploadTask(url, {
    httpMethod: "PUT",
    headers,
    sessionType: "background",
    onProgress: ({ bytesSent }) => onProgress(bytesSent),
    signal,
  });
  let result: Awaited<ReturnType<typeof task.uploadAsync>>;
  try {
    result = await task.uploadAsync();
  } catch (error) {
    if (signal.aborted) throw error;
    throw new NetworkError("upload failed (network)", { cause: error });
  } finally {
    task.release();
  }
  if (result.status < 200 || result.status >= 300) throw new TransferError(result.status);
}

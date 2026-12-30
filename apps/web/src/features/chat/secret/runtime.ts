/**
 * The account's secret talks bound to this browser: the server's clients, an IndexedDB store and a
 * lock shared by the account's tabs. Loaded lazily (see `talk.ts`): it brings the cryptography.
 */
import { chat } from "@tokuly/api";
import { TransferError } from "@tokuly/core/errors";
import { blobDesk, blobOf } from "@tokuly/secret-talk/blobs";
import { UnreadableFile } from "@tokuly/secret-talk/files";
import { IdbStore } from "@tokuly/secret-talk/idb";
import { SecretTalks } from "@tokuly/secret-talk/talks";
import { api } from "#/lib/api";
import { messageClient } from "../api";
import { useSecret } from "./talk";

/** A file's encrypted bytes. The object store has no name for one that was removed. */
async function download(url: string): Promise<Blob> {
  const response = await fetch(url, { cache: "no-store", credentials: "omit" });
  if (response.status === 404) throw new UnreadableFile("gone");
  if (!response.ok) throw new TransferError(response.status);
  return response.blob();
}

/**
 * What a file may be at an address of this page. The sender says what it is, and an address is of
 * this site: a page, an SVG picture or anything else that is XML (`video/x+xml`) opened there would
 * run its scripts as Tokuly.
 */
const SHOWN = /^(image\/(jpeg|png|gif|webp)|(video|audio)\/[\w.-]+)$/;

export function openTalks(userId: string, sessionId: string): SecretTalks<Blob> {
  return new SecretTalks({
    userId,
    sessionId,
    talks: () => api().service(chat.SecretTalkService),
    messages: messageClient,
    openStore: () => new IdbStore(userId),
    // Alone across this account's tabs, where the browser can.
    lock: (work) =>
      typeof navigator !== "undefined" && navigator.locks
        ? navigator.locks.request(`tokuly-secret-${userId}`, work)
        : work(),
    change: (update) => useSecret.setState(update),
    files: {
      desk: blobDesk,
      download,
      address: async (content, { contentType, size }) =>
        URL.createObjectURL(
          // The same bytes, not a copy of them, as what they are.
          (await blobOf(content)).slice(
            0,
            size,
            SHOWN.test(contentType) ? contentType : "application/octet-stream",
          ),
        ),
      release: (address) => URL.revokeObjectURL(address),
    },
  });
}

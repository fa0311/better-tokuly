/**
 * The files of a secret talk's message for a report of it. Nobody but the talk's devices can read
 * them, so the reporter's device decrypts them and uploads them for the moderation team
 * (`AssetPurpose.REPORT_EVIDENCE`), when the reporter says so.
 */
import { type chat, media } from "@tokuly/api";
import type { StoredBytes } from "./files";
import type { ExternalPart } from "./payload";
import type { FileRef } from "./shown-files";

/** All of a file, checked, and not in memory. */
export interface DecryptedFile<Stored extends StoredBytes = StoredBytes> {
  content: Stored;
  part: ExternalPart;
}

/** The files a report may bring. */
export interface Evidence {
  count: number;
  /** Decrypts and uploads what was not yet; the IDs of the uploads. */
  upload(): Promise<string[]>;
}

/**
 * The files `message` shows (not their previews), or nothing for a message without any. `read` is
 * this device's copy of one, none when there is none to have; `send` uploads it for `purpose` and answers its ID.
 */
export function evidenceOf<Stored extends StoredBytes>(
  message: Pick<chat.Message, "conversationId" | "id" | "encrypted" | "attachments">,
  read: (ref: FileRef) => Promise<DecryptedFile<Stored> | undefined>,
  send: (file: DecryptedFile<Stored>, purpose: media.AssetPurpose) => Promise<string>,
): Evidence | undefined {
  if (!message.encrypted || message.attachments.length === 0) return undefined;
  const refs = message.attachments.map(
    ({ assetId }): FileRef => ({
      conversationId: message.conversationId,
      messageId: message.id,
      assetId,
    }),
  );
  /** Kept for a report that was refused and is sent again. */
  const uploaded = new Map<string, string>();
  return {
    count: refs.length,
    async upload() {
      // One after the other: a device has room for one decrypted copy.
      for (const ref of refs) {
        if (uploaded.has(ref.assetId)) continue;
        const file = await read(ref);
        // A broken file among others does not keep them from the report.
        if (!file) continue;
        try {
          uploaded.set(ref.assetId, await send(file, media.AssetPurpose.REPORT_EVIDENCE));
        } finally {
          file.content.discard?.();
        }
      }
      if (uploaded.size === 0) throw new Error("none of the message's files can be read");
      return refs.flatMap(({ assetId }) => uploaded.get(assetId) ?? []);
    },
  };
}

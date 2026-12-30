/**
 * What a report brings of a secret talk's message. Nobody but the talk's devices can read it, so the
 * reporter's device says what it says, with what shows that it was sent (`Opened`), and with the keys
 * of its files when the reporter wants them seen: the server decrypts its own copies. A message of
 * version 1 commits to nothing: the device decrypts its files and uploads them for the moderation
 * team (`AssetPurpose.REPORT_EVIDENCE`).
 */
import { type chat, media } from "@tokuly/api";
import type { Opened } from "./engine";
import type { StoredBytes } from "./files";
import type { ExternalPart } from "./payload";
import type { FileRef } from "./shown-files";

/** All of a file, checked, and not in memory. */
export interface DecryptedFile<Stored extends StoredBytes = StoredBytes> {
  content: Stored;
  part: ExternalPart;
}

/** What goes into the report: fields of `CreateReportRequest`. */
export interface HandedIn {
  opened: Opened[];
  evidenceAssetIds: string[];
}

export interface Evidence {
  /** The files the reporter may send along, or keep back. */
  count: number;
  handIn(withFiles: boolean): Promise<HandedIn>;
}

/** This device's side of a talk: `SecretTalks`. */
export interface EvidenceSource<Stored extends StoredBytes> {
  opened(conversationId: string, messageId: string): Promise<Opened[]>;
  /** This device's copy of a file; none when there is none to have. */
  readFile(ref: FileRef): Promise<DecryptedFile<Stored> | undefined>;
}

/**
 * What a report of `message` brings; nothing for one the server reads itself. `send` uploads a file
 * for `purpose` and answers its ID.
 */
export function evidenceOf<Stored extends StoredBytes>(
  message: Pick<chat.Message, "conversationId" | "id" | "encrypted" | "attachments">,
  talk: EvidenceSource<Stored>,
  send: (file: DecryptedFile<Stored>, purpose: media.AssetPurpose) => Promise<string>,
): Evidence | undefined {
  if (!message.encrypted) return undefined;
  const { conversationId, id: messageId } = message;
  const assetIds = message.attachments.map(({ assetId }) => assetId);
  /** Kept for a report that was refused and is sent again. */
  const uploaded = new Map<string, string>();

  const uploads = async () => {
    // One after the other: a device has room for one decrypted copy.
    for (const assetId of assetIds) {
      if (uploaded.has(assetId)) continue;
      const file = await talk.readFile({ conversationId, messageId, assetId });
      // A broken file among others does not keep them from the report.
      if (!file) continue;
      try {
        uploaded.set(assetId, await send(file, media.AssetPurpose.REPORT_EVIDENCE));
      } finally {
        file.content.discard?.();
      }
    }
    if (uploaded.size === 0) throw new Error("none of the message's files can be read");
    return assetIds.flatMap((assetId) => uploaded.get(assetId) ?? []);
  };

  return {
    count: assetIds.length,
    async handIn(withFiles) {
      const opened = await talk.opened(conversationId, messageId);
      if (!withFiles || assetIds.length === 0)
        return { opened: opened.map((said) => ({ ...said, files: [] })), evidenceAssetIds: [] };
      const committed = opened.some((said) => said.files.length > 0);
      return { opened, evidenceAssetIds: committed ? [] : await uploads() };
    },
  };
}

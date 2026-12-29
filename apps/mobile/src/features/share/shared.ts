import { type AttachmentKind, classifyAttachment } from "@tokuly/core/chat";
import { File } from "expo-file-system";
import type { ResolvedSharePayload } from "expo-sharing";
import { create } from "zustand";
import { preparePhoto } from "#/features/media/prepare";

/** One picture, video, sound or file another app shared, as the composers take it. */
export interface SharedFile {
  kind: AttachmentKind;
  uri: string;
  name: string;
  contentType: string;
  size?: number;
}

/**
 * What another app shared with Tokuly (the system's share sheet), read once into the shape the
 * composers take: the text and links as one text, the files by what they are.
 */
export interface Shared {
  text: string;
  files: SharedFile[];
}

const nameOf = (uri: string) => decodeURIComponent(uri.split(/[/\\]/).pop() || "file");

/**
 * Reads the payloads the system handed over. Text and addresses are joined, one per line, in
 * the order they came. A photo is always sent as a picture (a file would keep where it was
 * taken). What cannot be read is left out and counted in `unreadable`: a photo that cannot be
 * converted, and a file the other app named but did not let this one read, whose copy
 * (`contentUri`) the system's reader promises without having made it.
 */
export async function readShared(
  payloads: ResolvedSharePayload[],
): Promise<{ shared: Shared; unreadable: number }> {
  const lines: string[] = [];
  const files: SharedFile[] = [];
  let unreadable = 0;
  for (const payload of payloads) {
    if (payload.shareType === "text" || payload.shareType === "url" || !payload.contentUri) {
      if (payload.value.trim()) lines.push(payload.value.trim());
      continue;
    }
    if (!new File(payload.contentUri).exists) {
      unreadable += 1;
      continue;
    }
    const contentType = payload.contentMimeType ?? payload.mimeType ?? "";
    const file: SharedFile = {
      kind: classifyAttachment(contentType),
      uri: payload.contentUri,
      name: payload.originalName || nameOf(payload.contentUri),
      contentType,
      size: payload.contentSize ?? undefined,
    };
    if (file.kind === "image") {
      try {
        files.push(await preparePhoto(file));
      } catch {
        unreadable += 1;
      }
    } else files.push(file);
  }
  return { shared: { text: lines.join("\n"), files }, unreadable };
}

export const isEmpty = (shared: Shared) => !shared.text && shared.files.length === 0;

/** Where what was shared goes on: one conversation, a new note, a new story. */
export type ShareTarget = `chat:${string}` | "note" | "story";

interface Handed {
  target: ShareTarget | null;
  shared: Shared | null;
  /** The chooser hands what was shared to a composer, which opens next. */
  hand(target: ShareTarget, shared: Shared): void;
  /** What waits for the composer of `target`: what it draws from its first frame on. */
  waiting(target: ShareTarget): Shared | null;
  /** The composer of `target` takes what was handed to it, once. */
  take(target: ShareTarget): Shared | null;
  clear(): void;
}

/**
 * What the share chooser handed to a composer, held for the moment between the two screens: the
 * composer that opens for that target takes it and it is gone. Dropped when the account changes
 * (`./lifecycle`): one account's choice is not the next one's.
 */
export const useHanded = create<Handed>((set, get) => ({
  target: null,
  shared: null,
  hand: (target, shared) => set({ target, shared }),
  waiting: (target) => (get().target === target ? get().shared : null),
  take(target) {
    const shared = get().waiting(target);
    if (shared) set({ target: null, shared: null });
    return shared;
  },
  clear: () => set({ target: null, shared: null }),
}));

import { type AttachmentKind, classifyAttachment, needsConversion } from "@tokuly/core/chat";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import type { ResolvedSharePayload } from "expo-sharing";
import { create } from "zustand";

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

/** A photo in a format the server cannot decode (HEIC) becomes a JPEG here, as one from the library does. */
async function asJpeg(file: SharedFile): Promise<SharedFile> {
  const image = await ImageManipulator.manipulate(file.uri).renderAsync();
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.9 });
  return {
    kind: "image",
    uri: saved.uri,
    name: `${file.name.replace(/\.[^.]*$/, "") || "photo"}.jpg`,
    contentType: "image/jpeg",
  };
}

/**
 * Reads the payloads the system handed over. Text and addresses are joined, one per line, in
 * the order they came. A photo is always sent as a picture (a file would keep where it was
 * taken): one that cannot be converted is left out and counted in `unreadable`.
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
    const contentType = payload.contentMimeType ?? payload.mimeType ?? "";
    const file: SharedFile = {
      kind: classifyAttachment(contentType),
      uri: payload.contentUri,
      name: payload.originalName || nameOf(payload.contentUri),
      contentType,
      size: payload.contentSize ?? undefined,
    };
    if (file.kind === "image" && needsConversion(contentType)) {
      try {
        files.push(await asJpeg(file));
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
  take(target) {
    const held = get();
    if (held.target !== target || !held.shared) return null;
    set({ target: null, shared: null });
    return held.shared;
  },
  clear: () => set({ target: null, shared: null }),
}));

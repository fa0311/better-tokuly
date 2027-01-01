import { type common, media } from "@tokuly/api";
import {
  assetState,
  chosenPeopleOnly,
  sentState,
  UPLOAD_START,
  type UploadProgress,
} from "@tokuly/core/media";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { useEffect, useRef, useState } from "react";
import { uploadFile } from "#/features/media/upload";
import type { Account } from "#/features/session/account";
import { say } from "#/lib/say";
import { forgetFiles, keepFile } from "#/platform/transfer";
import { useAddMedia } from "./add-media";
import { useRecordingLimit } from "./limits";

export interface PendingPhoto {
  key: string;
  kind: "image" | "video";
  /** What the tile shows: the picked file, or a draft's stored image (a video's still). */
  uri: string;
  /** It is on what is edited already: withheld by now, its tile says so. */
  image?: common.Image;
  /**
   * Set once the upload is processed (or for a draft's photo, from the start): the asset of the
   * first purpose it is for.
   */
  assetId?: string;
  /** The same for each purpose it is for. */
  assets?: Partial<Record<media.AssetPurpose, string>>;
  /** It can be attached only to what chosen people see. */
  chosenOnly?: boolean;
  /** Nothing is made of it yet, so it is not sent (`purposes`). */
  idle?: boolean;
  /** How far the upload is, until `assetId` is set. */
  upload: UploadProgress;
  error?: unknown;
}

/** A file as the library, the camera or another app's share gives it. */
interface Picked {
  uri: string;
  kind: "image" | "video";
  name: string;
  contentType: string;
}

/** A photo's upload for one purpose: the server keeps an asset per purpose. */
type Sent = Pick<PendingPhoto, "assetId" | "chosenOnly" | "upload" | "error">;

/** A photo as it is held: what was picked, for whom, and how far each of its uploads is. */
interface Held {
  photo: PendingPhoto;
  /** Not of a draft's photo, which is up already. */
  picked?: { account: Account; file: Picked };
  sent: Partial<Record<media.AssetPurpose, Sent>>;
}

const uploadKey = (photo: string, purpose: media.AssetPurpose) => `${photo}-${purpose}`;

const START: Sent = { upload: UPLOAD_START };

/** A photo as its tile shows it: as far as the slowest of the uploads it is wanted for. */
function shown({ photo, picked, sent }: Held, wanted: readonly media.AssetPurpose[]): PendingPhoto {
  if (!picked) return photo;
  const parts = wanted.map((purpose) => sent[purpose] ?? START);
  const [first] = parts;
  const waiting = parts.find((part) => !part.assetId);
  return {
    ...photo,
    // One nothing is made of yet has nothing to wait for.
    upload: waiting?.upload ?? sentState(1),
    idle: parts.length === 0,
    assetId: waiting ? undefined : first?.assetId,
    assets: Object.fromEntries(wanted.map((purpose) => [purpose, sent[purpose]?.assetId])),
    chosenOnly: parts.some((part) => part.chosenOnly),
    error: parts.find((part) => part.error !== undefined)?.error,
  };
}

let counter = 0;

const forNote = (kind: PendingPhoto["kind"]) => [
  kind === "video" ? media.AssetPurpose.NOTE_VIDEO : media.AssetPurpose.NOTE_IMAGE,
];

/**
 * The photos of a post being written (a note, a community thread or reply:
 * uploads for a note, or for the `purposes` given), `max` at most; with `video`, one video instead
 * of them (a note takes either, never both). What a form makes of its photos may change while it is
 * open: a purpose that joins later is uploaded for then, one that leaves is no longer waited for,
 * and a photo with none waits here. Each goes up as soon as it is picked,
 * as the account that opened the library (captured before the library is
 * awaited: pictures chosen after another account took over, or after the
 * composer closed, are dropped; the upload stops when that account is no
 * longer the active one), kept in the app's documents while it goes. Leaving
 * the composer stops what is still going and throws the copies away; the
 * server drops unused uploads itself.
 */
export function usePhotoUploads(
  max: number,
  {
    initial = [],
    video = false,
    purposes = forNote,
  }: {
    initial?: PendingPhoto[];
    video?: boolean;
    /** What the photo at `index` is uploaded for. */
    purposes?(kind: PendingPhoto["kind"], index: number): readonly media.AssetPurpose[];
  } = {},
) {
  const videoLimit = useRecordingLimit(media.AssetPurpose.NOTE_VIDEO);
  const [held, setHeld] = useState<Held[]>(() => initial.map((photo) => ({ photo, sent: {} })));
  /** By upload (`uploadKey`): what is still going, and what has been started for a photo at all. */
  const aborts = useRef(new Map<string, AbortController>());
  const started = useRef(new Set<string>());
  const closed = useRef(false);
  useEffect(() => {
    const running = aborts.current;
    closed.current = false;
    return () => {
      closed.current = true;
      for (const [key, abort] of running) {
        abort.abort();
        forgetFiles(key);
      }
    };
  }, []);

  const patch = (key: string, purpose: media.AssetPurpose, change: Partial<Sent>) =>
    setHeld((current) =>
      current.map((one) =>
        one.photo.key === key
          ? {
              ...one,
              sent: { ...one.sent, [purpose]: { ...START, ...one.sent[purpose], ...change } },
            }
          : one,
      ),
    );

  const upload = async (
    { account, file: picked }: NonNullable<Held["picked"]>,
    photoKey: string,
    purpose: media.AssetPurpose,
  ) => {
    const key = uploadKey(photoKey, purpose);
    const abort = new AbortController();
    aborts.current.set(key, abort);
    try {
      const kept = await keepFile(key, picked.uri, picked.name);
      const asset = await uploadFile(
        account,
        purpose,
        { uri: kept.uri, name: picked.name, contentType: picked.contentType, size: kept.size },
        {
          until: "ready",
          save: () => {},
          onProgress: (sent) => patch(photoKey, purpose, { upload: sentState(sent) }),
          onUpdate: (update) => patch(photoKey, purpose, { upload: assetState(update) }),
          signal: abort.signal,
        },
      );
      patch(photoKey, purpose, { assetId: asset.id, chosenOnly: chosenPeopleOnly(asset) });
    } catch (error) {
      if (!abort.signal.aborted) patch(photoKey, purpose, { error });
    } finally {
      aborts.current.delete(key);
      forgetFiles(key);
    }
  };

  const photos = held.map((one, index) => shown(one, purposes(one.photo.kind, index)));
  // After every render: what the photos are for may have changed with it.
  useEffect(() => {
    for (const [index, { photo, picked }] of held.entries())
      for (const purpose of picked ? purposes(photo.kind, index) : []) {
        const key = uploadKey(photo.key, purpose);
        if (!picked || started.current.has(key)) continue;
        started.current.add(key);
        void upload(picked, photo.key, purpose);
      }
  });

  /** Adds what is already chosen (the sheet's, or shared from another app), for `account`. */
  const add = (account: Account, picked: Picked[]) => {
    if (closed.current) return;
    const taken: Picked[] = [];
    for (const one of picked) {
      const beside = [...photos, ...taken];
      if (beside.length >= max) {
        say(NOTES_ANSWERS, "uploads.tooMany", { count: max });
        break;
      }
      // A video goes alone: the first thing added says which of the two the post has.
      if (beside.length > 0 && [one, ...beside].some((item) => item.kind === "video"))
        say(NOTES_ANSWERS, "uploads.videoAlone");
      else taken.push(one);
    }
    setHeld((current) => [
      ...current,
      ...taken.map((file) => ({
        photo: {
          key: `photo-${Date.now()}-${counter++}`,
          kind: file.kind,
          uri: file.uri,
          upload: UPLOAD_START,
        },
        picked: { account, file },
        sent: {},
      })),
    ]);
  };

  const full = photos.length >= max || photos.some((photo) => photo.kind === "video");
  // The sheet (撮る, ライブラリ) and the editor; what comes back belongs to the account that
  // opened it, in the composer still open (`useAddMedia` drops the rest).
  const adder = useAddMedia({
    rules: {
      kinds: video && photos.length === 0 ? ["image", "video"] : ["image"],
      max: full ? 0 : max - photos.length,
      maxVideoSeconds: videoLimit,
    },
    onAdd: (picked, account) => add(account, picked),
  });

  const remove = (key: string) => {
    for (const [upload, abort] of aborts.current) if (upload.startsWith(`${key}-`)) abort.abort();
    setHeld((current) => current.filter(({ photo }) => photo.key !== key));
  };

  /** Empties the row once what was written went out (the uploads are used by then). */
  const clear = () => setHeld([]);

  return {
    photos,
    add,
    clear,
    full,
    /** Opens the add-media sheet; `node` must be rendered. */
    pick: adder.open,
    node: adder.node,
    remove,
    busy: photos.some((photo) => !photo.assetId && !photo.idle && !photo.error),
    failed: photos.some((photo) => photo.error !== undefined),
    assetIds: photos.flatMap((photo) => (photo.assetId ? [photo.assetId] : [])),
  };
}

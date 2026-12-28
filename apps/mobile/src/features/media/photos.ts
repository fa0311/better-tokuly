import { media } from "@tokuly/api";
import { chosenPeopleOnly } from "@tokuly/core/media";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { useEffect, useRef, useState } from "react";
import { uploadFile } from "#/features/media/upload";
import type { Account } from "#/features/session/account";
import { say } from "#/lib/say";
import { forgetFiles, keepFile } from "#/platform/transfer";
import { useAddMedia } from "./add-media";
import { useRecordingLimit } from "./limits";
import { assetState, sentState, UPLOAD_START, type UploadState } from "./upload-stage";

export interface PendingPhoto {
  key: string;
  kind: "image" | "video";
  /** What the tile shows: the picked file, or a draft's stored image (a video's still). */
  uri: string;
  /** Set once the upload is processed (or for a draft's photo, from the start). */
  assetId?: string;
  /** It can be attached only to what chosen people see. */
  chosenOnly?: boolean;
  /** How far the upload is, until `assetId` is set. */
  upload: UploadState;
  error?: unknown;
}

/** A file as the library, the camera or another app's share gives it. */
interface Picked {
  uri: string;
  kind: "image" | "video";
  name: string;
  contentType: string;
}

let counter = 0;

/**
 * The photos of a post being written (a note, a community thread or reply:
 * uploads of purpose NOTE_IMAGE, or the `purpose` given), `max` at most; with `video`, one video instead
 * of them (a note takes either, never both: NOTE_VIDEO). Each goes up as soon as it is picked,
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
    purpose = media.AssetPurpose.NOTE_IMAGE,
  }: { initial?: PendingPhoto[]; video?: boolean; purpose?: media.AssetPurpose } = {},
) {
  const videoLimit = useRecordingLimit(media.AssetPurpose.NOTE_VIDEO);
  const [photos, setPhotos] = useState<PendingPhoto[]>(initial);
  const aborts = useRef(new Map<string, AbortController>());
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

  const patch = (key: string, change: Partial<PendingPhoto>) =>
    setPhotos((current) =>
      current.map((photo) => (photo.key === key ? { ...photo, ...change } : photo)),
    );

  const upload = async (account: Account, key: string, picked: Picked) => {
    const abort = new AbortController();
    aborts.current.set(key, abort);
    try {
      const kept = await keepFile(key, picked.uri, picked.name);
      const asset = await uploadFile(
        account,
        picked.kind === "video" ? media.AssetPurpose.NOTE_VIDEO : purpose,
        { uri: kept.uri, name: picked.name, contentType: picked.contentType, size: kept.size },
        {
          until: "ready",
          save: () => {},
          onProgress: (sent) => patch(key, { upload: sentState(sent) }),
          onUpdate: (update) => patch(key, { upload: assetState(update) }),
          signal: abort.signal,
        },
      );
      patch(key, { assetId: asset.id, chosenOnly: chosenPeopleOnly(asset) });
    } catch (error) {
      if (!abort.signal.aborted) patch(key, { error });
    } finally {
      aborts.current.delete(key);
      forgetFiles(key);
    }
  };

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
    const added = taken.map((one) => ({ picked: one, key: `photo-${Date.now()}-${counter++}` }));
    setPhotos((current) => [
      ...current,
      ...added.map(({ picked, key }) => ({
        key,
        kind: picked.kind,
        uri: picked.uri,
        upload: UPLOAD_START,
      })),
    ]);
    for (const { picked, key } of added) void upload(account, key, picked);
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
    aborts.current.get(key)?.abort();
    setPhotos((current) => current.filter((photo) => photo.key !== key));
  };

  /** Empties the row once what was written went out (the uploads are used by then). */
  const clear = () => setPhotos([]);

  return {
    photos,
    add,
    clear,
    full,
    /** Opens the add-media sheet; `node` must be rendered. */
    pick: adder.open,
    node: adder.node,
    remove,
    busy: photos.some((photo) => !photo.assetId && !photo.error),
    failed: photos.some((photo) => photo.error !== undefined),
    assetIds: photos.flatMap((photo) => (photo.assetId ? [photo.assetId] : [])),
  };
}

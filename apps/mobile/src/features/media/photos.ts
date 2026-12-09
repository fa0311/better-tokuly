import { media } from "@tokuly/api";
import { useEffect, useRef, useState } from "react";
import { uploadFile } from "#/features/media/upload";
import type { Account } from "#/features/session/account";
import { forgetFiles, keepFile } from "#/platform/transfer";
import { useAddMedia } from "./add-media";

export interface PendingPhoto {
  key: string;
  /** What the tile shows: the picked file, or a draft's stored image. */
  uri: string;
  /** Set once the upload is processed (or for a draft's photo, from the start). */
  assetId?: string;
  progress: number;
  error?: unknown;
}

let counter = 0;

/**
 * The photos of a post being written (a note, a community thread or reply:
 * uploads of purpose NOTE_IMAGE), `max` at most. Each goes up as soon as it is picked,
 * as the account that opened the library (captured before the library is
 * awaited: pictures chosen after another account took over, or after the
 * composer closed, are dropped; the upload stops when that account is no
 * longer the active one), kept in the app's documents while it goes. Leaving
 * the composer stops what is still going and throws the copies away; the
 * server drops unused uploads itself.
 */
export function usePhotoUploads(max: number, initial: PendingPhoto[] = []) {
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

  const upload = async (
    account: Account,
    key: string,
    picked: { uri: string; name: string; contentType: string },
  ) => {
    const abort = new AbortController();
    aborts.current.set(key, abort);
    try {
      const kept = await keepFile(key, picked.uri, picked.name);
      const asset = await uploadFile(
        account,
        media.AssetPurpose.NOTE_IMAGE,
        { uri: kept.uri, name: picked.name, contentType: picked.contentType, size: kept.size },
        {
          until: "ready",
          save: () => {},
          onProgress: (progress) => patch(key, { progress }),
          signal: abort.signal,
        },
      );
      patch(key, { assetId: asset.id, progress: 1 });
    } catch (error) {
      if (!abort.signal.aborted) patch(key, { error });
    } finally {
      aborts.current.delete(key);
      forgetFiles(key);
    }
  };

  // The sheet (撮る, ライブラリ) and the editor; what comes back belongs to the account that
  // opened it, in the composer still open (`useAddMedia` drops the rest).
  const adder = useAddMedia({
    rules: { kinds: ["image"], max: Math.max(0, max - photos.length) },
    onAdd: (picked, account) => {
      if (closed.current) return;
      const added = picked.map((media) => ({
        picked: media,
        key: `photo-${Date.now()}-${counter++}`,
      }));
      setPhotos((current) => [
        ...current,
        ...added.map(({ picked, key }) => ({ key, uri: picked.uri, progress: 0 })),
      ]);
      for (const { picked, key } of added) void upload(account, key, picked);
    },
  });

  /** Adds pictures that are already chosen (shared from another app), for `account`. */
  const add = (account: Account, picked: { uri: string; name: string; contentType: string }[]) => {
    if (closed.current) return;
    const added = picked
      .slice(0, Math.max(0, max - photos.length))
      .map((one) => ({ picked: one, key: `photo-${Date.now()}-${counter++}` }));
    setPhotos((current) => [
      ...current,
      ...added.map(({ picked, key }) => ({ key, uri: picked.uri, progress: 0 })),
    ]);
    for (const { picked, key } of added) void upload(account, key, picked);
  };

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
    full: photos.length >= max,
    /** Opens the add-media sheet; `node` must be rendered. */
    pick: adder.open,
    node: adder.node,
    remove,
    busy: photos.some((photo) => !photo.assetId && !photo.error),
    failed: photos.some((photo) => photo.error !== undefined),
    assetIds: photos.flatMap((photo) => (photo.assetId ? [photo.assetId] : [])),
  };
}

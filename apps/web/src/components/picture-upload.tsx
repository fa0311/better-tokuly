import type { media } from "@tokuly/api";
import { assetState, sentState, UPLOAD_START, type UploadProgress } from "@tokuly/core/media";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { errorMessage } from "#/lib/errors";
import { uploadAndProcess } from "#/lib/upload";
import { UploadVeil } from "./being-checked";
import { useHoldSubmit } from "./ui/form";

/** A dotLottie animation: a stamp's file that is no picture (browsers have no type for it). */
const LOTTIE = /\.lottie$/i;

/**
 * A picture picked for a form, which goes up at once and is used when the form is saved. The form
 * draws `sending` in the picture's box while there is one, with `veil` over it:
 *
 *     {url && <img src={picture.sending ?? url} />}
 *     {picture.veil}
 *
 * `send` answers with the asset and an address of the picked file that lives as long as the form,
 * or with nothing when it failed (the person was told) or was replaced by another. The form's
 * `SubmitButton` waits for it; a form with a button of its own turns it off while `busy`. Leaving
 * the form gives the upload up. What is saved without a form takes `useUploadState`, which goes on.
 */
export function usePictureUpload({
  purpose,
  namespace,
  onRefused = toast.error,
}: {
  purpose: media.AssetPurpose;
  /** The namespace that holds the area's refusals. */
  namespace: string;
  /** Says why it failed, where a toast is not enough. */
  onRefused?(message: string): void;
}) {
  const [upload, setUpload] = useState<{ url?: string; state: UploadProgress }>();
  useHoldSubmit(upload !== undefined);
  const running = useRef<AbortController>(undefined);
  const urls = useRef<string[]>([]);
  useEffect(
    () => () => {
      running.current?.abort();
      for (const url of urls.current.splice(0)) URL.revokeObjectURL(url);
    },
    [],
  );

  const send = async (
    file: Blob & { name?: string },
  ): Promise<{ asset: media.Asset; url: string } | undefined> => {
    running.current?.abort();
    const controller = new AbortController();
    running.current = controller;
    const url = URL.createObjectURL(file);
    urls.current.push(url);
    const drawn = LOTTIE.test(file.name ?? "") ? undefined : url;
    const show = (state: UploadProgress) => {
      if (!controller.signal.aborted) setUpload({ url: drawn, state });
    };
    show(UPLOAD_START);
    try {
      const asset = await uploadAndProcess(file, {
        purpose,
        signal: controller.signal,
        onProgress: (sent) => show(sentState(sent)),
        onUpdate: (update) => show(assetState(update)),
      });
      return controller.signal.aborted ? undefined : { asset, url };
    } catch (error) {
      if (!controller.signal.aborted) onRefused(errorMessage(error, { namespace }));
    } finally {
      if (!controller.signal.aborted) setUpload(undefined);
    }
  };

  return {
    /** The picked picture while it is on its way; nothing for an animation no `<img>` can draw. */
    sending: upload?.url,
    busy: upload !== undefined,
    /** Lies over the picture's box, which has a position. */
    veil: upload && <UploadVeil {...upload.state} />,
    send,
  };
}

/** One of several pictures of a form: one it had already, or a picked one on its way or up. */
export interface FormPicture {
  key: string;
  url: string;
  /** Set once it can be used. */
  assetId?: string;
  /** How far it is until then. */
  state?: UploadProgress;
}

/**
 * The same for several pictures, each in its place from the moment it was picked: draw `pictures`,
 * each with a `PictureVeil` in its box. They go up side by side, so one that is withheld holds up no other.
 */
export function usePictureUploads({
  purpose,
  namespace,
  saved = [],
}: {
  purpose: media.AssetPurpose;
  /** The namespace that holds the area's refusals. */
  namespace: string;
  /** What the form starts with. */
  saved?: { assetId: string; url: string }[];
}) {
  const [pictures, setPictures] = useState<FormPicture[]>(() =>
    saved.map((picture) => ({ ...picture, key: picture.assetId })),
  );
  const running = useRef(new Map<string, { controller: AbortController; url: string }>());
  const busy = pictures.some((picture) => !picture.assetId);
  useHoldSubmit(busy);
  const drop = (key: string) => {
    const upload = running.current.get(key);
    running.current.delete(key);
    upload?.controller.abort();
    if (upload) URL.revokeObjectURL(upload.url);
  };
  useEffect(() => {
    const uploads = running.current;
    return () => {
      for (const { controller, url } of uploads.values()) {
        controller.abort();
        URL.revokeObjectURL(url);
      }
      uploads.clear();
    };
  }, []);

  const change = (key: string, next: Partial<FormPicture>) =>
    setPictures((current) =>
      current.map((picture) => (picture.key === key ? { ...picture, ...next } : picture)),
    );
  const remove = (key: string) => {
    drop(key);
    setPictures((current) => current.filter((picture) => picture.key !== key));
  };
  const send = async (file: File) => {
    const key = crypto.randomUUID();
    const controller = new AbortController();
    const url = URL.createObjectURL(file);
    running.current.set(key, { controller, url });
    setPictures((current) => [...current, { key, url, state: UPLOAD_START }]);
    try {
      const asset = await uploadAndProcess(file, {
        purpose,
        signal: controller.signal,
        onProgress: (sent) => change(key, { state: sentState(sent) }),
        onUpdate: (update) => change(key, { state: assetState(update) }),
      });
      change(key, { assetId: asset.id, state: undefined });
    } catch (error) {
      if (controller.signal.aborted) return;
      toast.error(errorMessage(error, { namespace }));
      remove(key);
    }
  };

  return {
    pictures,
    busy,
    /** Those that can be used, in their order. */
    assetIds: pictures.flatMap((picture) => picture.assetId ?? []),
    add: (files: File[]) => {
      for (const file of files) void send(file);
    },
    remove,
    reset() {
      for (const key of [...running.current.keys()]) drop(key);
      setPictures([]);
    },
  };
}

/** The veil of one of `usePictureUploads`' pictures, in the box it is drawn in. */
export function PictureVeil({ picture, className }: { picture: FormPicture; className?: string }) {
  return picture.state && <UploadVeil {...picture.state} className={className} />;
}

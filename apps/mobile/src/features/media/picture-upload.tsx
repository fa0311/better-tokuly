import type { media } from "@tokuly/api";
import { useEffect, useRef, useState } from "react";
import { UploadVeil } from "#/components/being-checked";
import { toast } from "#/components/toast";
import { type Account, isActive } from "#/features/session/account";
import { fitToFrame, type ProfileFrame } from "#/features/settings/profile-image";
import { errorMessage } from "#/lib/errors";
import { type LocalFile, uploadAndProcess } from "#/lib/upload";
import { assetState, sentState, UPLOAD_START, type UploadState } from "./upload-stage";

/** A picture as the pickers give it, or a file of the phone. */
type Picked = { uri: string; name: string; contentType?: string; width?: number; height?: number };

/**
 * A picture picked for a form, which goes up at once and is used when the form is saved. The form
 * draws `sending` in the picture's box while there is one, with `veil` over it, and waits to be
 * saved while `busy`:
 *
 *     {url && <Image source={picture.sending ?? url} />}
 *     {picture.veil}
 *
 * `send` answers with the asset and the file it was made from, or with nothing when it failed (the
 * person was told), was replaced by another, or the account was switched. Leaving the form gives
 * the upload up. What is saved without a form takes `useUploadState`, which goes on.
 */
export function usePictureUpload({
  purpose,
  namespace,
  frame,
  onRefused = toast.error,
}: {
  purpose: media.AssetPurpose;
  /** The namespace that holds the area's refusals. */
  namespace: string;
  /** What the picture is cut to first. */
  frame?: ProfileFrame;
  /** Is told why it failed, where a toast of its own is not right. */
  onRefused?(message: string): void;
}) {
  const [upload, setUpload] = useState<{ uri: string; state: UploadState }>();
  const running = useRef<AbortController>(undefined);
  useEffect(() => () => running.current?.abort(), []);

  const send = async (
    picked: Picked,
    account: Account,
  ): Promise<{ asset: media.Asset; uri: string } | undefined> => {
    running.current?.abort();
    const controller = new AbortController();
    running.current = controller;
    const { signal } = controller;
    const show = (state: UploadState) => {
      if (!signal.aborted) setUpload({ uri: picked.uri, state });
    };
    show(UPLOAD_START);
    try {
      const file: LocalFile = frame
        ? await fitToFrame(picked, frame)
        : { uri: picked.uri, name: picked.name, type: picked.contentType ?? "" };
      if (signal.aborted || !isActive(account)) return;
      const asset = await uploadAndProcess(file, {
        purpose,
        api: account.api,
        signal,
        onProgress: (sent) => show(sentState(sent)),
        onUpdate: (update) => show(assetState(update)),
      });
      return signal.aborted || !isActive(account) ? undefined : { asset, uri: file.uri };
    } catch (error) {
      if (!signal.aborted && isActive(account)) onRefused(errorMessage(error, { namespace }));
    } finally {
      if (!signal.aborted) setUpload(undefined);
    }
  };

  return {
    /** The picked picture while it is on its way. */
    sending: upload?.uri,
    busy: upload !== undefined,
    /** Lies over the picture's box. */
    veil: upload && <UploadVeil {...upload.state} />,
    send,
  };
}

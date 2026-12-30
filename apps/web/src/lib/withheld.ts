import { useQuery } from "@tanstack/react-query";
import { type common, media } from "@tokuly/api";
import { checkedQuery, LONG_CHECK_MS } from "@tokuly/core/media";
import { useEffect, useEffectEvent, useState } from "react";
import { api } from "./api";
import { waitForAsset } from "./upload";

/**
 * Whether one of the viewer's own uploads is being checked, and so not shown
 * to others. Only its owner is told: ask for nobody else's. `ask` says when
 * there is a reason to.
 */
export function useBeingChecked(assetId: string | undefined, ask: boolean): boolean {
  return useCheck(assetId, ask).checked;
}

/** `useBeingChecked`, and whether the answer is still on its way. */
function useCheck(assetId: string | undefined, ask: boolean) {
  const { data, isLoading } = useQuery(
    checkedQuery(() => api().service(media.MediaService), ask ? assetId : undefined),
  );
  return { checked: ask && data === true, asking: ask && isLoading };
}

/**
 * The same for a picture on the screen: it is asked about once it does not
 * load, for a withheld picture answers nobody. Draw `BeingChecked` in its
 * place while `withheld` (`asking`: that is not known yet), and give the `<img>` `onError`. A picture without
 * an `<img>` of its own (a banner, a video's poster) names its URL in `probe`.
 */
export function useOwnPicture(
  image: common.Image | undefined,
  mine: boolean,
  probe?: string,
): { withheld: boolean; asking: boolean; onError(): void } {
  const [failed, setFailed] = useState<string>();
  const assetId = image?.assetId;
  const watched = mine && assetId ? probe : undefined;
  useEffect(() => {
    if (!watched) return;
    const picture = new Image();
    picture.onerror = () => setFailed(assetId);
    picture.src = watched;
    return () => {
      picture.onerror = null;
    };
  }, [watched, assetId]);
  const { checked, asking } = useCheck(assetId, mine && failed !== undefined && failed === assetId);
  return {
    withheld: checked,
    asking,
    onError: () => setFailed(assetId),
  };
}

/** True once `checking` has gone on for longer than a check usually takes. */
export function useTakesLong(checking: boolean): boolean {
  const [long, setLong] = useState(false);
  useEffect(() => {
    if (!checking) return;
    const timer = setTimeout(() => setLong(true), LONG_CHECK_MS);
    return () => {
      clearTimeout(timer);
      setLong(false);
    };
  }, [checking]);
  return checking && long;
}

/**
 * One of the viewer's own uploads as the server last told it, live while `assetId` is given.
 * `onEnd` runs once it is ready, failed or no longer told about; its signal ends with the screen.
 */
export function useWatchedAsset(
  assetId: string | undefined,
  onEnd?: (signal: AbortSignal) => void,
): media.Asset | undefined {
  const [asset, setAsset] = useState<media.Asset>();
  const ended = useEffectEvent((signal: AbortSignal) => onEnd?.(signal));
  useEffect(() => {
    if (!assetId) return;
    const abort = new AbortController();
    const end = () => {
      if (!abort.signal.aborted) ended(abort.signal);
    };
    waitForAsset(assetId, setAsset, abort.signal).then(end, end);
    return () => abort.abort();
  }, [assetId]);
  return asset && asset.id === assetId ? asset : undefined;
}

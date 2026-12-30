import { onlineManager } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import { FIRST_SHOWING, showingRead, shownAgain, wasNotShown, wasShown } from "@tokuly/core/media";
import type { TriedRead } from "@tokuly/core/query";
import { useEffect, useState } from "react";
import { TryAgain } from "#/components/ui/try-again";
import { useOwnPicture } from "#/lib/withheld";

/**
 * What a viewer that fills the screen shows, as far as the browser has fetched it (`Showing`). What did not come is
 * asked for again by the person or once the network is back; `key` whatever draws it by `tries`.
 */
export function useShowing() {
  const [showing, setShowing] = useState(FIRST_SHOWING);
  const again = () => setShowing(shownAgain);
  const failed = showing.state === "failed";
  useEffect(
    () =>
      failed ? onlineManager.subscribe((online) => online && setShowing(shownAgain)) : undefined,
    [failed],
  );
  return {
    ...showing,
    failed,
    read: showingRead(showing, again),
    onShown: () => setShowing(wasShown),
    onFailed: () => setShowing(wasNotShown),
  };
}

/** `useShowing` for a photo: the viewer's own that is `withheld` has not failed, it is being checked. */
export function useShownPhoto(image: common.Image | undefined, mine: boolean) {
  const { onFailed, failed, state, ...showing } = useShowing();
  const { withheld, asking, onError } = useOwnPicture(image, mine);
  return {
    ...showing,
    withheld,
    // Which of the two it is comes with an answer: until then it is still on its way.
    state: asking ? "loading" : state,
    failed: failed && !withheld && !asking,
    onFailed: () => {
      onError();
      onFailed();
    },
  };
}

/** In a viewer, where the photo or film would be: that it did not come, and the way to try again. */
export function ViewerFailed({ words, read }: { words: string; read?: TriedRead }) {
  return (
    <div
      role="alert"
      data-testid="viewer-failed"
      className="absolute inset-0 grid place-items-center bg-black px-6 text-center text-white"
    >
      <div className="flex flex-col items-center gap-4">
        <p className="font-black">{words}</p>
        {read && <TryAgain reads={[read]} />}
      </div>
    </div>
  );
}

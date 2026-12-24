import * as ScreenOrientation from "expo-screen-orientation";
import { useEffect } from "react";
import { useOnPhone } from "#/lib/layout";

/**
 * Keeps the app upright on a phone's screen and lets it turn on a large one: unfolding a foldable
 * unlocks it, folding it locks it again. It goes by the screen, not by the window: locked in half of
 * a large one, Android would put the app between black bars. The app declares no orientation of its
 * own (`app.config.ts`), so a large screen is never letterboxed.
 */
export function useOrientationByScreen(): void {
  // A folded foldable and a Flip's cover screen are phones too.
  const upright = useOnPhone();
  useEffect(() => {
    const change = upright
      ? ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP)
      : ScreenOrientation.unlockAsync();
    // Refused on an iPad in split view: it is not the app's to turn.
    change.catch(() => {});
  }, [upright]);
}

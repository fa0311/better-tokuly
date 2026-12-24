import {
  allowScreenCaptureAsync,
  disableAppSwitcherProtectionAsync,
  enableAppSwitcherProtectionAsync,
  preventScreenCaptureAsync,
} from "expo-screen-capture";
import { useEffect } from "react";
import { Platform } from "react-native";
import { useScreenInFront } from "#/lib/screen-in-front";

const KEY = "hidden-from-capture";

/** How many of what is on screen ask for it: the screen is let go of with the last of them. */
let holders = 0;

/**
 * Keeps the screen that calls it out of screenshots, screen recordings and
 * the app switcher's preview while it is the one in front: for what opens an account or a stream to
 * whoever has it (a two-step key, recovery codes, a stream key, an overlay's address). Android's
 * FLAG_SECURE covers all three; iOS blurs the app while it is not in front.
 */
export function useHiddenFromCapture(): void {
  const inFront = useScreenInFront();
  useEffect(() => {
    if (!inFront) return;
    holders += 1;
    if (holders === 1) {
      void preventScreenCaptureAsync(KEY).catch(() => {});
      if (Platform.OS === "ios") void enableAppSwitcherProtectionAsync(1).catch(() => {});
    }
    return () => {
      holders -= 1;
      if (holders > 0) return;
      void allowScreenCaptureAsync(KEY).catch(() => {});
      if (Platform.OS === "ios") void disableAppSwitcherProtectionAsync().catch(() => {});
    };
  }, [inFront]);
}

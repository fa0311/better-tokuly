import { AppState } from "react-native";

/**
 * Whether any window of the app is on screen. `AppState` follows one window; on Android a
 * full-screen video has another, and a small window or a question of the system pauses the app
 * that is still seen (`on-screen.android.ts`).
 */
export const isOnScreen = (): boolean => AppState.currentState !== "background";

/** Tells when that changes, until the function it returns is called. */
export function watchOnScreen(changed: () => void): () => void {
  const subscription = AppState.addEventListener("change", changed);
  return () => subscription.remove();
}

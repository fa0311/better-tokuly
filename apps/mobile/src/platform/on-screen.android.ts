import { NativeModule, requireOptionalNativeModule } from "expo";
import { AppState } from "react-native";

declare class OnScreenModule extends NativeModule<{
  onChange(change: { onScreen: boolean }): void;
}> {
  isOnScreen(): boolean;
}

/** `modules/tokuly-on-screen`; a build from before it knows the app's own window only. */
const native = requireOptionalNativeModule<OnScreenModule>("TokulyOnScreen");

/** `on-screen.ts` says what these are for. */
export const isOnScreen = (): boolean =>
  native?.isOnScreen() ?? AppState.currentState !== "background";

export function watchOnScreen(changed: () => void): () => void {
  const subscription =
    native?.addListener("onChange", changed) ?? AppState.addEventListener("change", changed);
  return () => subscription.remove();
}

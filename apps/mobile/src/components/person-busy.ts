import { KeyboardController } from "react-native-keyboard-controller";
import { useKeyboardVisible } from "#/components/keyboard";
import { useWindowOver, windowOver } from "#/components/windows";

/**
 * Whether the person is in the middle of something: they type, or have a sheet open over the page.
 * What would come up by itself waits (a badge's card, new cells of the あしあと), as with the web's
 * function of the same name (`lib/page-held.ts`).
 */
export const personBusy = () => KeyboardController.isVisible() || windowOver();

export function usePersonBusy(): boolean {
  const typing = useKeyboardVisible();
  const covered = useWindowOver();
  return typing || covered;
}

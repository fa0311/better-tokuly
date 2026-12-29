import { createContext, type ReactNode, useContext } from "react";
import { Modal } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  type EdgeInsets,
  SafeAreaInsetsContext,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Room } from "#/lib/layout";
import { ModalSheetHost } from "./sheet";
import { OnNoScreen } from "./stands-on-top";
import { WindowToaster } from "./toast";

/** The whole screen's insets, for a part of it that has fewer (a page above the tab bar). */
export const ScreenInsets = createContext<EdgeInsets | null>(null);

/**
 * The insets of the whole screen, wherever the caller is: for a component that draws a
 * `FullScreenModal`. What is inside the modal has them from `useSafeAreaInsets`.
 */
export function useScreenInsets(): EdgeInsets {
  const here = useSafeAreaInsets();
  return useContext(ScreenInsets) ?? here;
}

/**
 * A screen over everything else, drawn in a window of its own (the camera, the trimmer, a photo
 * viewer): the back button calls `onClose`. Its sheets and `confirm()` questions are drawn inside
 * it, not under it at `SheetHost`, where they would not be seen. Nothing of it exists while it is
 * closed.
 */
export function FullScreenModal({
  visible,
  onClose,
  animation = "slide",
  children,
}: {
  visible: boolean;
  onClose(): void;
  /** `fade` for a viewer that opens from what it shows, `slide` for a tool. */
  animation?: "slide" | "fade";
  children: ReactNode;
}) {
  const here = useContext(SafeAreaInsetsContext);
  const insets = useContext(ScreenInsets) ?? here;
  return (
    <Modal visible={visible} animationType={animation} onRequestClose={onClose}>
      {visible && (
        // A modal is a window of its own: its gestures need their own root.
        <GestureHandlerRootView style={{ flex: 1 }}>
          <SafeAreaInsetsContext.Provider value={insets}>
            {/* It has the whole window, whatever column what opened it stands in. */}
            <Room width={null}>
              <OnNoScreen>
                <ModalSheetHost>{children}</ModalSheetHost>
              </OnNoScreen>
            </Room>
          </SafeAreaInsetsContext.Provider>
          <WindowToaster shown={visible} inSheet={false} />
        </GestureHandlerRootView>
      )}
    </Modal>
  );
}

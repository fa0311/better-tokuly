import type { ReactNode } from "react";
import { Modal } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { ModalSheetHost } from "./sheet";
import { WindowToaster } from "./toast";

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
  return (
    <Modal visible={visible} animationType={animation} onRequestClose={onClose}>
      {visible && (
        // A modal is a window of its own: its gestures need their own root.
        <GestureHandlerRootView style={{ flex: 1 }}>
          <ModalSheetHost>{children}</ModalSheetHost>
          <WindowToaster shown={visible} inSheet={false} />
        </GestureHandlerRootView>
      )}
    </Modal>
  );
}

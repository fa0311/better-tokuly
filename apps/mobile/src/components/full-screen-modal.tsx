import { createContext, type ReactNode, useContext, useRef, useState } from "react";
import { Modal } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  type EdgeInsets,
  SafeAreaInsetsContext,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useClosedByLink } from "#/lib/followed-link";
import { Room } from "#/lib/layout";
import { discardsUnsent } from "./confirm";
import { ModalSheetHost } from "./sheet";
import { SheetTexts, type TypedTexts } from "./sheet-text";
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
 *
 * A followed link that leads to the page under it closes it, as a `Sheet`: over words typed in it and not
 * sent it asks first. One that opens another screen needs nothing: Android takes the window away with the
 * screen it belongs to and shows it again, as it was, with that screen.
 */
export function FullScreenModal({
  visible,
  onClose,
  animation = "slide",
  stays = false,
  children,
}: {
  visible: boolean;
  onClose(): void;
  /** `fade` for a viewer that opens from what it shows, `slide` for a tool. */
  animation?: "slide" | "fade";
  /** No link closes it. */
  stays?: boolean;
  children: ReactNode;
}) {
  const here = useContext(SafeAreaInsetsContext);
  const insets = useContext(ScreenInsets) ?? here;
  const [typed] = useState<TypedTexts>(() => new Map());
  const now = useRef({ visible, onClose });
  now.current = { visible, onClose };
  const asking = useRef(false);
  const leave = async () => {
    if (typed.size === 0) return onClose();
    if (asking.current) return;
    asking.current = true;
    const discard = await discardsUnsent();
    asking.current = false;
    if (!discard || !now.current.visible) return;
    for (const putBack of [...typed.values()]) putBack();
    now.current.onClose();
  };
  useClosedByLink(visible && !stays, () => void leave());
  return (
    <Modal visible={visible} animationType={animation} onRequestClose={onClose}>
      {visible && (
        // A modal is a window of its own: its gestures need their own root.
        <GestureHandlerRootView style={{ flex: 1 }}>
          <SafeAreaInsetsContext.Provider value={insets}>
            {/* It has the whole window, whatever column what opened it stands in. */}
            <Room width={null}>
              <OnNoScreen>
                <ModalSheetHost>
                  <SheetTexts.Provider value={typed}>{children}</SheetTexts.Provider>
                </ModalSheetHost>
              </OnNoScreen>
            </Room>
          </SafeAreaInsetsContext.Provider>
          <WindowToaster shown={visible} inSheet={false} />
        </GestureHandlerRootView>
      )}
    </Modal>
  );
}

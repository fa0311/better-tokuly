import { Portal } from "@rn-primitives/portal";
import { X } from "lucide-react-native";
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  useContext,
  useId,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { type GestureResponderEvent, Modal, Platform, Pressable } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  type EdgeInsets,
  SafeAreaInsetsContext,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useClosedByLink } from "#/lib/followed-link";
import { Room } from "#/lib/layout";
import { useCoversScreen } from "#/lib/looked-at";
import { useTheme } from "#/lib/theme";
import { discardsUnsent } from "./confirm";
import { KeyboardAvoidingView, useKeyboardStaysAway } from "./keyboard";
import { ModalSheetHost, useHostUnder } from "./sheet";
import { SheetTexts, type TypedTexts } from "./sheet-text";
import { OnNoScreen } from "./stands-on-top";
import { SystemBars } from "./system-bars";
import { WindowToaster } from "./toast";
import { OwnKeyboard, PageUnder, WindowKeyboard } from "./window-keyboard";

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

/** Closes the modal as its back button does. */
const Leave = createContext(() => {});

/** What closes the `FullScreenModal` around as its back button does, for a way out that is no X. */
export const useModalClose = () => useContext(Leave);

/** The X of a `FullScreenModal`'s bar: closes it as the back button does. */
export function ModalClose({ testID, label }: { testID: string; label?: string }) {
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  const leave = useModalClose();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label ?? t("actions.close")}
      onPress={leave}
      className="size-11 items-center justify-center rounded-full bg-surface-2 active:bg-surface-3"
    >
      <X size={20} color={colors.ink} />
    </Pressable>
  );
}

/**
 * A touch in the modal that nothing in it takes is nobody's. To React what opened the modal is around it, the bubble
 * of a message around its video, and would be asked next. `Modal` answers by taking the touch itself, and Android then
 * takes it away from what is native in there and was following it: a pager being swiped, a player's bar being dragged.
 */
const staysHere = (touch: GestureResponderEvent) => {
  touch.stopPropagation();
  return false;
};

/**
 * A screen over everything else, drawn in a window of its own (the camera, the trimmer, a photo
 * viewer): the back button and its `ModalClose` call `onClose`. Its sheets and `confirm()` questions are drawn inside
 * it, not under it at `SheetHost`, where they would not be seen. Nothing of it exists while it is
 * closed.
 *
 * It ends where the keyboard begins, as a `Sheet` does: what stands at its foot stands above the keyboard,
 * and a form in it is a `FormScrollView` with what sends it as the `footer`.
 *
 * Closed by the person over words typed in it, or work of theirs (`UnsentChoices`), that were not sent, it
 * asks before they are lost, as a `Sheet`; what the screen closes itself (a cancel button beside the one
 * that saves, a save that went through) closes without a question. A cancel button that is the only way out
 * on the screen is its X: it asks (`useModalClose`).
 *
 * A followed link that leads to the page under it closes it as the person would. One that opens another
 * screen needs nothing: Android takes the window away with the
 * screen it belongs to and shows it again, as it was, with that screen.
 */
export function FullScreenModal({
  visible,
  onClose,
  animation = "slide",
  dismissible = true,
  stays = false,
  children,
}: {
  visible: boolean;
  onClose(): void;
  /** `fade` for a viewer that opens from what it shows, `slide` for a tool. */
  animation?: "slide" | "fade";
  /** False while the person may not close it (an answer is on its way), as of a `Sheet`. */
  dismissible?: boolean;
  /** No link closes it. */
  stays?: boolean;
  children: ReactNode;
}) {
  const here = useContext(SafeAreaInsetsContext);
  const insets = useContext(ScreenInsets) ?? here;
  const [typed] = useState<TypedTexts>(() => new Map());
  const now = useRef({ visible, dismissible, onClose });
  now.current = { visible, dismissible, onClose };
  const asking = useRef(false);
  const leave = async () => {
    if (asking.current || !now.current.dismissible) return;
    if (typed.size === 0) return now.current.onClose();
    asking.current = true;
    const discard = await discardsUnsent();
    asking.current = false;
    if (!discard || !now.current.visible) return;
    for (const putBack of [...typed.values()]) putBack();
    now.current.onClose();
  };
  useCoversScreen(visible);
  useKeyboardStaysAway(visible);
  useClosedByLink(visible && dismissible && !stays, () => void leave());
  return (
    <OwnKeyboard>
      <PageUnder covered={visible} />
      <Modal visible={visible} animationType={animation} onRequestClose={() => void leave()}>
        {visible && (
          // A modal is a window of its own: its gestures need their own root.
          <GestureHandlerRootView style={{ flex: 1 }} onStartShouldSetResponder={staysHere}>
            <SystemBars />
            <WindowKeyboard />
            <SafeAreaInsetsContext.Provider value={insets}>
              {/* It has the whole window, whatever column what opened it stands in. */}
              <Room width={null}>
                <OnNoScreen>
                  <ModalSheetHost>
                    <SheetTexts.Provider value={typed}>
                      <Leave.Provider value={() => void leave()}>
                        <KeyboardAvoidingView className="flex-1">{children}</KeyboardAvoidingView>
                      </Leave.Provider>
                    </SheetTexts.Provider>
                  </ModalSheetHost>
                </OnNoScreen>
              </Room>
              {/* In here: a page that opens the modal may have fewer insets than the window. */}
              <WindowToaster shown={visible} />
            </SafeAreaInsetsContext.Provider>
          </GestureHandlerRootView>
        )}
      </Modal>
    </OwnKeyboard>
  );
}

/**
 * A `FullScreenModal` of no screen, over whatever is open when it opens (the screen of a call): a page, a sheet, another
 * full-screen modal. No link closes it. On Android the window that opens last is in front; iOS presents a modal only
 * from the one in front, and so it is drawn there.
 */
export function FullScreenOverAll(props: Omit<ComponentProps<typeof FullScreenModal>, "stays">) {
  const name = useId();
  const host = useHostUnder(props.visible);
  const modal = <FullScreenModal {...props} stays />;
  if (Platform.OS !== "ios" || host === undefined) return modal;
  return (
    <Portal name={`modal${name}`} hostName={host}>
      {modal}
    </Portal>
  );
}

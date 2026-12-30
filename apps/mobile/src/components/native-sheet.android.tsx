import {
  AnimatedVisibility,
  EnterTransition,
  ExitTransition,
  Host,
  ModalBottomSheet,
  type ModalBottomSheetRef,
  RNHostView,
} from "@expo/ui/jetpack-compose";
import { useEffect, useImperativeHandle, useRef, useState } from "react";
import { TextInput, View } from "react-native";
import { focusAgain } from "#/components/keyboard";
import { Room, useSheetPlace } from "#/lib/layout";
import type { NativeSheetProps } from "./native-sheet";
import { PageUnder, WindowKeyboard } from "./window-keyboard";

// The sheet moves by itself; what holds it only comes and goes.
const AT_ONCE_IN = EnterTransition.fadeIn({ initialAlpha: 1 });
const AT_ONCE_OUT = ExitTransition.fadeOut({ targetAlpha: 1 });

/**
 * Compose's `ModalBottomSheet`, from the parts `@expo/ui` gives. Its own ready-made sheet
 * (`@expo/ui/community/bottom-sheet`) throws its content away whenever it closes; here Compose
 * drops the window and React keeps the content, so a sheet put away comes back with what was
 * typed in it.
 */
export function NativeSheet({
  ref,
  shown,
  dismissible,
  color,
  onClose,
  onDismiss,
  children,
}: NativeSheetProps) {
  const place = useSheetPlace();
  const native = useRef<ModalBottomSheetRef>(null);
  const [open, setOpen] = useState(shown);
  const isOpen = useRef(shown);
  const told = useRef({ onClose, onDismiss });
  told.current = { onClose, onDismiss };

  const closed = () => {
    // A drag may end while `close()` is on its way: told once.
    if (!isOpen.current) return;
    isOpen.current = false;
    setOpen(false);
    told.current.onClose();
    told.current.onDismiss();
  };
  const onClosed = useRef(closed);
  onClosed.current = closed;

  useEffect(() => {
    if (shown) {
      isOpen.current = true;
      setOpen(true);
    } else onClosed.current();
  }, [shown]);

  // Android brings no keyboard up in a window that has no focus itself yet, and a field that takes the focus as the
  // sheet opens (`autoFocus`) asks for it before that: it asks again once the sheet is all up. Only the
  // first time: a sheet that comes back leaves a keyboard down that was put away.
  const taken = useRef(false);
  const onFocus = () => {
    if (taken.current) return;
    taken.current = true;
    const field = TextInput.State.currentlyFocusedInput();
    void native.current?.expand().then(() => {
      if (!isOpen.current) return;
      if (field && field === TextInput.State.currentlyFocusedInput()) focusAgain(field);
    });
  };
  useImperativeHandle(ref, () => ({
    close: () => void native.current?.hide().then(() => onClosed.current()),
  }));

  return (
    // Over the whole window, so that a zero-height host is not detached (`removeClippedSubviews`), and
    // still there while the sheet is away: no touch may land on it. The view says so, since `Host`
    // takes `pointerEvents` on Android and does nothing with it (#2672).
    <View
      style={{ position: "absolute", top: 0, bottom: 0, width: place.window }}
      pointerEvents="none"
    >
      <PageUnder covered={open} />
      <Host style={{ flex: 1 }}>
        <AnimatedVisibility
          visible={open}
          enterTransition={AT_ONCE_IN}
          exitTransition={AT_ONCE_OUT}
        >
          <ModalBottomSheet
            ref={native}
            onDismissRequest={closed}
            skipPartiallyExpanded
            sheetGesturesEnabled={dismissible}
            containerColor={color}
            properties={{
              shouldDismissOnBackPress: dismissible,
              shouldDismissOnClickOutside: dismissible,
            }}
          >
            <RNHostView matchContents>
              <View style={{ width: place.sheet, paddingLeft: place.left }}>
                <View onFocus={onFocus} style={{ width: place.width }}>
                  <WindowKeyboard />
                  <Room width={place.width}>{children}</Room>
                </View>
              </View>
            </RNHostView>
          </ModalBottomSheet>
        </AnimatedVisibility>
      </Host>
    </View>
  );
}

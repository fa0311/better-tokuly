import BottomSheet, { type BottomSheetMethods } from "@expo/ui/community/bottom-sheet";
import { type ReactNode, type Ref, useImperativeHandle, useRef } from "react";

export interface NativeSheetProps {
  ref?: Ref<Pick<BottomSheetMethods, "close">>;
  /** Up, or away. Away it keeps its content: shown again, it is as it was. */
  shown: boolean;
  dismissible: boolean;
  color: string;
  /** It went away: closed by the person, by `close()`, or because `shown` turned false. */
  onClose(): void;
  /** Right after, once nothing of it is on screen. */
  onDismiss(): void;
  children: ReactNode;
}

/** The platform's bottom sheet (SwiftUI's; `native-sheet.android.tsx` is Compose's). */
export function NativeSheet({ ref, shown, dismissible, color, ...sheet }: NativeSheetProps) {
  const native = useRef<BottomSheetMethods>(null);
  useImperativeHandle(ref, () => ({ close: () => native.current?.close() }));
  return (
    <BottomSheet
      ref={native}
      index={shown ? 0 : -1}
      enablePanDownToClose={dismissible}
      backgroundStyle={{ backgroundColor: color }}
      {...sheet}
    />
  );
}

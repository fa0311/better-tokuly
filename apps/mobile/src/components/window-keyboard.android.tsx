import { requireNativeView, requireOptionalNativeModule } from "expo";
import {
  type ComponentType,
  createContext,
  type ReactNode,
  type Ref,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { findNodeHandle, type HostInstance, type ViewProps } from "react-native";
import {
  type FocusedInputLayoutChangedEvent,
  type FocusedInputSelectionChangedEvent,
  type KeyboardAnimationContext,
  KeyboardContext,
  type NativeEvent,
} from "react-native-keyboard-controller";
import { useEvent, useSharedValue } from "react-native-reanimated";

// A build from before it does not have it, or only its view.
const native = requireOptionalNativeModule<{
  typeOn?(field: number): Promise<void>;
  ownKeyboard?: boolean;
  pageUnder?: boolean;
}>("TokulyWindowKeyboard");
const NativeWindowKeyboard = native
  ? (requireNativeView("TokulyWindowKeyboard") as ComponentType<
      ViewProps & { ref?: Ref<HostInstance> }
    >)
  : null;
const NativePageUnder = native?.pageUnder
  ? requireNativeView<ViewProps & { covered: boolean }>("TokulyWindowKeyboard", "PageUnderView")
  : null;

/** What a worklet that hears of the keyboard is to Reanimated, which does not say so in its types. */
interface Listener {
  workletEventHandler: {
    registerForEvents(view: number): void;
    unregisterFromEvents(view: number): void;
  };
}

/** Everybody in a window who hears of its keyboard: from the moment its view is there, which can be after them. */
function listeners() {
  const all = new Set<Listener["workletEventHandler"]>();
  let view: number | null = null;
  return {
    at(next: HostInstance | null) {
      const was = view;
      view = findNodeHandle(next) ?? null;
      for (const one of all) {
        if (was) one.unregisterFromEvents(was);
        if (view) one.registerForEvents(view);
      }
    },
    add: (listener: unknown) => {
      const one = (listener as Listener).workletEventHandler;
      all.add(one);
      if (view) one.registerForEvents(view);
      return () => {
        all.delete(one);
        if (view) one.unregisterFromEvents(view);
      };
    },
  };
}

const ViewOfWindow = createContext<((view: HostInstance | null) => void) | undefined>(undefined);

type Told = NativeEvent & FocusedInputLayoutChangedEvent & FocusedInputSelectionChangedEvent;
const TOLD = [
  "onKeyboardMove",
  "onKeyboardMoveInteractive",
  "onKeyboardMoveEnd",
  "onFocusedInputLayoutChanged",
  "onFocusedInputSelectionChanged",
];

/**
 * Around everything a window over the page draws (a sheet, a full-screen modal): the keyboard library's values and
 * events in it are those of its own window, which its `WindowKeyboard` hears of. So the page under it keeps the room it
 * had, and is told where the keyboard is once the window has gone.
 */
export const OwnKeyboard = native?.ownKeyboard
  ? function OwnKeyboard({ children }: { children: ReactNode }) {
      const page = useContext(KeyboardContext);
      const height = useSharedValue(0);
      const progress = useSharedValue(0);
      const layout = useSharedValue<FocusedInputLayoutChangedEvent | null>(null);
      const selection = useSharedValue<FocusedInputSelectionChangedEvent | null>(null);
      const [heard] = useState(listeners);
      const values = useEvent<Told>((event) => {
        "worklet";
        if (event.eventName.endsWith("onFocusedInputSelectionChanged")) selection.value = event;
        else if (event.eventName.endsWith("onFocusedInputLayoutChanged")) {
          layout.value = event.target === -1 ? null : event;
          if (event.target === -1) selection.value = null;
        } else {
          height.value = -event.height;
          progress.value = event.progress;
        }
      }, TOLD);
      useLayoutEffect(() => heard.add(values), [heard, values]);
      const own = useMemo(
        (): KeyboardAnimationContext => ({
          ...page,
          reanimated: { height, progress },
          layout,
          selection,
          setKeyboardHandlers: heard.add,
          setInputHandlers: heard.add,
        }),
        [page, height, progress, layout, selection, heard],
      );
      return (
        <KeyboardContext.Provider value={own}>
          <ViewOfWindow.Provider value={heard.at}>{children}</ViewOfWindow.Provider>
        </KeyboardContext.Provider>
      );
    }
  : ({ children }: { children: ReactNode }) => children;

/**
 * In a window that React Native draws in over the page: makes the keyboard library follow the keyboard and the focused
 * field there (`modules/tokuly-window-keyboard`), and tell the `OwnKeyboard` around it.
 */
export const WindowKeyboard = () => {
  const at = useContext(ViewOfWindow);
  return (
    NativeWindowKeyboard && (
      <NativeWindowKeyboard ref={at} pointerEvents="none" style={{ height: 0 }} />
    )
  );
};

/**
 * In the page a window over it is opened from (a sheet, a full-screen modal): while that is up (`covered`) Android gives
 * no field of the page the focus. It would once a key is typed in the other window, and bring the keyboard up over
 * the page when that is gone.
 */
export const PageUnder = ({ covered }: { covered: boolean }) =>
  NativePageUnder && (
    <NativePageUnder
      covered={covered}
      pointerEvents="none"
      style={{ position: "absolute", width: 0, height: 0 }}
    />
  );

/** Brings the keyboard back to a field, its caret where it was, once the window it is in is in front again. */
export function typeOn(input: HostInstance) {
  const field = findNodeHandle(input);
  if (field) void native?.typeOn?.(field);
}

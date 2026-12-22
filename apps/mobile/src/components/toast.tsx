import { useEffect, useId } from "react";
import { Platform, StyleSheet, useWindowDimensions } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Toaster as SonnerToaster } from "sonner-native";
import { create } from "zustand";
import { sticker, useTheme } from "#/lib/theme";

/**
 * A short message that comes and goes by itself: something was done, or failed (the web's
 * `sonner`, through `sonner-native`, under the same calls). `toast(message)` informs,
 * `toast.success` confirms what the person did, `toast.error` says what went wrong
 * (`errorMessage(error)`). A toast never asks anything: a question is a `confirm()`.
 */
export { toast } from "sonner-native";

/**
 * The windows open over the app's own, the one in front last. Android draws a sheet and a
 * full-screen modal in windows of their own, above everything of the app's: the toasts are drawn
 * in the one in front, and go on in the one behind it when that closes. iOS has a window for them
 * above all of these.
 */
const useWindows = create<{ open: string[] }>(() => ({ open: [] }));

/** Where toasts are drawn: once, in the root layout, clear of the status bar. */
export function Toaster() {
  const covered = useWindows(({ open }) => open.length > 0);
  return covered ? null : <Toasts />;
}

/** The toasts of a window of its own (`Sheet`, `FullScreenModal`), while it is the one in front. */
export function WindowToaster({ shown, inSheet = true }: { shown: boolean; inSheet?: boolean }) {
  return Platform.OS === "android" && shown ? <InWindow inSheet={inSheet} /> : null;
}

function InWindow({ inSheet }: { inSheet: boolean }) {
  const id = useId();
  useEffect(() => {
    useWindows.setState(({ open }) => ({ open: [...open, id] }));
    return () =>
      useWindows.setState(({ open }) => ({ open: open.filter((other) => other !== id) }));
  }, [id]);
  const inFront = useWindows(({ open }) => open.at(-1) === id);
  if (!inFront) return null;
  return (
    // A window of its own: the swipe that sends a toast away needs its own root.
    <GestureHandlerRootView style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Toasts offset={inSheet ? 4 : undefined} />
    </GestureHandlerRootView>
  );
}

/** Swiped up or sideways, a toast goes. */
function Toasts({ offset }: { offset?: number }) {
  const { colors, dark } = useTheme();
  const { height } = useWindowDimensions();
  return (
    <SonnerToaster
      position="top-center"
      theme={dark ? "dark" : "light"}
      fullWindowOverlay
      swipeToDismissDirection="up"
      visibleToasts={3}
      duration={4000}
      offset={offset}
      // The toasts are laid out over this box, which has no height of its own: Android leaves
      // what lies outside its parent out of the accessibility tree. Touches pass through it.
      positionerStyle={{ height }}
      toastOptions={{
        style: {
          ...sticker(colors, "sm"),
          borderRadius: 16,
          backgroundColor: colors.surface,
        },
        titleStyle: { color: colors.ink, fontWeight: "800", fontSize: 15 },
        descriptionStyle: { color: colors["ink-soft"], fontSize: 13 },
      }}
    />
  );
}

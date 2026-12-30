import type { ComponentProps } from "react";
import { View } from "react-native";
import { type Edge, useSafeAreaInsets } from "react-native-safe-area-context";

const EVERY_EDGE: readonly Edge[] = ["top", "right", "bottom", "left"];

/**
 * A screen's box, clear of the system's bars and the notch on its `edges`. It has that padding when it is
 * first drawn. The library's own `SafeAreaView` is drawn without one and gets it from native code by way
 * of the JavaScript thread: a screen stands under the status bar first and moves down when that thread
 * has time, so nothing else imports it (`biome.jsonc`).
 *
 * On its `edges` the padding is this one alone: more room there belongs to what is inside.
 */
export function SafeAreaView({
  edges = EVERY_EDGE,
  style,
  ...view
}: ComponentProps<typeof View> & { edges?: readonly Edge[] }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      {...view}
      style={[
        edges.includes("top") && { paddingTop: insets.top },
        edges.includes("right") && { paddingRight: insets.right },
        edges.includes("bottom") && { paddingBottom: insets.bottom },
        edges.includes("left") && { paddingLeft: insets.left },
        style,
      ]}
    />
  );
}

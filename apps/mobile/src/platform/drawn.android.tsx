import { requireNativeView, requireOptionalNativeModule } from "expo";
import { StyleSheet, type ViewProps } from "react-native";

type DrawnEvent = { nativeEvent: { drawn: boolean } };

/** `modules/tokuly-drawn`; `null` in a build without it (an older development client). */
const NativeDrawn = requireOptionalNativeModule("TokulyDrawn")
  ? requireNativeView<ViewProps & { onDrawn: (event: DrawnEvent) => void }>("TokulyDrawn")
  : null;

/**
 * Tells whether what it stands beside is drawn: `false` as it leaves the window (a page under another
 * does), `true` once it is in one again and laid out.
 */
export function Drawn({ onChange }: { onChange: (drawn: boolean) => void }) {
  if (!NativeDrawn) return null;
  return (
    <NativeDrawn
      style={styles.nowhere}
      pointerEvents="none"
      onDrawn={({ nativeEvent }) => onChange(nativeEvent.drawn)}
    />
  );
}

const styles = StyleSheet.create({ nowhere: { position: "absolute", width: 0, height: 0 } });

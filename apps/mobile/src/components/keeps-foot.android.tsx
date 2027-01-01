import { requireNativeView, requireOptionalNativeModule } from "expo";
import { type ComponentProps, useLayoutEffect, useState } from "react";
import { findNodeHandle, StyleSheet, type ViewProps } from "react-native";
import type { KeepsFoot as Shared } from "./keeps-foot";

/** `modules/tokuly-keeps-foot`; `null` in a build without it (an older development client). */
const NativeKeepsFoot = requireOptionalNativeModule("TokulyKeepsFoot")
  ? requireNativeView<ViewProps & { scroller: number | null }>("TokulyKeepsFoot")
  : null;

/** The same on Android: the list is scrolled as it is laid out, whatever it was that changed its height. */
export function KeepsFoot({ scroller, children }: Omit<ComponentProps<typeof Shared>, "part">) {
  const [tag, setTag] = useState<number | null>(null);
  // Told in the commit after the list's own, when the list is there to be found; and again when it is another one.
  useLayoutEffect(() => setTag(findNodeHandle(scroller.current) ?? null));
  return (
    <>
      {children()}
      {NativeKeepsFoot && (
        <NativeKeepsFoot style={styles.nowhere} pointerEvents="none" scroller={tag} />
      )}
    </>
  );
}

const styles = StyleSheet.create({ nowhere: { position: "absolute", width: 0, height: 0 } });

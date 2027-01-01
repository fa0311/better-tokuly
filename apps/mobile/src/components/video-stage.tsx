import { useRef, useState } from "react";
import { useWindowDimensions, View, type ViewInstance, type ViewProps } from "react-native";
import { usePlays } from "#/components/stands-on-top";
import { stageHeight, useLayout } from "#/lib/layout";

/**
 * What a video plays in at the top of a page, as wide as the page and 16:9: lower where a window is
 * too short for that (split screen), and down to the fold when the phone stands half open like a
 * laptop, with the page on the half that lies. `className` is its ground, black without one.
 */
export function VideoStage({ className = "bg-black", style, onLayout, ...rest }: ViewProps) {
  const { width, fold } = useLayout();
  const { height } = useWindowDimensions();
  usePlays();
  const box = useRef<ViewInstance>(null);
  const [top, setTop] = useState(0);
  return (
    <View
      {...rest}
      ref={box}
      onLayout={(event) => {
        onLayout?.(event);
        box.current?.measureInWindow((_x, y) => setTop(y));
      }}
      className={`w-full ${className}`}
      style={[{ height: stageHeight(width, height, fold, top) }, style]}
    />
  );
}
